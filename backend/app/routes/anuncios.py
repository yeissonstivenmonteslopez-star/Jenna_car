"""Anuncios de portada guardados en la base MySQL de la aplicación."""
import json
import os
import re

from flask import Blueprint, current_app, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from ..auth.decorators import jwt_required
from ..extensions import db
from ..models import Anuncio

anuncios_bp = Blueprint('anuncios', __name__)
DEFAULT_ANUNCIOS = [
    {'titulo': 'Se busca mecánico', 'texto': 'En Jenna Car estamos buscando mecánico para nuestro equipo.', 'enlace': '', 'imagen': '', 'activo': True},
    {'titulo': 'Diagnósticos para viajes', 'texto': 'Desde el 1 de diciembre, prepara tu vehículo para viajar con un diagnóstico preventivo en Jenna Car.', 'enlace': '', 'imagen': '/diagnostico-viajes.png', 'activo': True},
]


def _legacy_path():
    configured = current_app.config.get('ANUNCIOS_PATH')
    return configured or os.path.join(current_app.instance_path, 'anuncios.json')


def _read_legacy():
    try:
        with open(_legacy_path(), encoding='utf-8') as file:
            data = json.load(file)
        return data if isinstance(data, list) else None
    except (OSError, ValueError):
        return None


def _normalize(items):
    if not isinstance(items, list) or len(items) > 5:
        return None, 'Indica hasta cinco anuncios.'
    normalized = []
    for item in items:
        if not isinstance(item, dict):
            return None, 'Revisa el formato de los anuncios.'
        titulo = str(item.get('titulo', '')).strip()
        texto = str(item.get('texto', '')).strip()
        enlace = str(item.get('enlace', '')).strip()
        imagen = str(item.get('imagen', '')).strip()
        if len(titulo) > 70 or len(texto) > 180 or len(enlace) > 300 or len(imagen) > 300:
            return None, 'El título, texto o enlace excede el máximo permitido.'
        if any(value and not (value.startswith('/') or re.match(r'^https://', value, re.I)) for value in (enlace, imagen)):
            return None, 'Los enlaces e imágenes deben usar una ruta del sitio o una URL https.'
        if not titulo or not texto:
            return None, 'Cada anuncio requiere título y mensaje.'
        normalized.append({'titulo': titulo, 'texto': texto, 'enlace': enlace, 'imagen': imagen,
                           'activo': bool(item.get('activo', True))})
    return normalized, None


def _replace_rows(items, es_semilla=False):
    db.session.query(Anuncio).delete(synchronize_session=False)
    db.session.add_all([
        Anuncio(**item, orden=position, es_semilla=es_semilla)
        for position, item in enumerate(items)
    ])
    db.session.commit()


def _rows():
    rows = Anuncio.query.order_by(Anuncio.orden.asc(), Anuncio.id.asc()).all()
    # Import custom announcements from the old JSON store once, if the file
    # survived the transition. Migration-created defaults are marked as seeds.
    if rows and all(row.es_semilla for row in rows):
        legacy = _read_legacy()
        if legacy is not None:
            normalized, error = _normalize(legacy)
            if not error:
                _replace_rows(normalized)
                rows = Anuncio.query.order_by(Anuncio.orden.asc(), Anuncio.id.asc()).all()
        else:
            for row in rows:
                row.es_semilla = False
            db.session.commit()
    return rows


def _serialize(rows):
    return [{'titulo': row.titulo, 'texto': row.texto, 'enlace': row.enlace,
             'imagen': row.imagen, 'activo': row.activo} for row in rows]


@anuncios_bp.get('')
def listar_anuncios():
    try:
        return jsonify({'data': [item for item in _serialize(_rows()) if item['activo']]})
    except SQLAlchemyError:
        db.session.rollback()
        current_app.logger.exception('No se pudieron cargar los anuncios de la base de datos')
        return jsonify({'error': 'No fue posible cargar los anuncios.'}), 503


@jwt_required(roles=['admin'])
def admin_anuncios():
    try:
        return jsonify({'data': _serialize(_rows())})
    except SQLAlchemyError:
        db.session.rollback()
        current_app.logger.exception('No se pudieron cargar los anuncios de administración')
        return jsonify({'error': 'No fue posible cargar los anuncios.'}), 503


@jwt_required(roles=['admin'])
def guardar_anuncios_admin():
    payload = request.get_json(silent=True) or {}
    normalized, error = _normalize(payload.get('data'))
    if error:
        return jsonify({'error': error}), 400
    try:
        _replace_rows(normalized)
        return jsonify({'data': normalized})
    except SQLAlchemyError:
        db.session.rollback()
        current_app.logger.exception('No se pudieron guardar los anuncios')
        return jsonify({'error': 'No fue posible guardar los anuncios en la base de datos.'}), 503


@anuncios_bp.get('/carrusel')
def listar_anuncios_carrusel():
    """Avisos breves para el carrusel informativo de la portada."""
    return listar_anuncios()

