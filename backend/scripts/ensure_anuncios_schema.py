"""Create only the announcements table when an existing deployment lacks it.

Render's free plan does not run pre-deploy commands. This narrowly scoped,
idempotent bootstrap lets the service add its own table without replaying the
legacy migration chain against an already populated database.
"""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import inspect

from app import create_app
from app.extensions import db
from app.models import Anuncio


DEFAULT_ANUNCIOS = [
    {
        'titulo': 'Se busca mecánico',
        'texto': 'En Jenna Car estamos buscando mecánico para nuestro equipo.',
        'enlace': '',
        'imagen': '',
        'activo': True,
        'orden': 0,
        'es_semilla': True,
    },
    {
        'titulo': 'Diagnósticos para viajes',
        'texto': (
            'Desde el 1 de diciembre, prepara tu vehículo para viajar con '
            'un diagnóstico preventivo en Jenna Car.'
        ),
        'enlace': '',
        'imagen': '/diagnostico-viajes.png',
        'activo': True,
        'orden': 1,
        'es_semilla': True,
    },
]


def main():
    app = create_app()
    with app.app_context():
        engine = db.engine
        with engine.connect().execution_options(jenna_schema_migration=True) as connection:
            if inspect(connection).has_table(Anuncio.__tablename__):
                print('La tabla anuncios ya existe; no se hicieron cambios.')
                return

            Anuncio.__table__.create(bind=connection, checkfirst=True)
            connection.execute(Anuncio.__table__.insert(), DEFAULT_ANUNCIOS)
            connection.commit()
            print('Se creó la tabla anuncios y se insertaron los avisos iniciales.')


if __name__ == '__main__':
    main()
