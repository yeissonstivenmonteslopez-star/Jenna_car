from ..extensions import db
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy import UniqueConstraint


class Anuncio(db.Model):
    __tablename__ = 'anuncios'
    __table_args__ = (UniqueConstraint('orden', name='uq_anuncios_orden'),)

    id = db.Column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    titulo = db.Column(db.String(70), nullable=False)
    texto = db.Column(db.String(180), nullable=False)
    enlace = db.Column(db.String(300), nullable=False, default='')
    imagen = db.Column(db.String(300), nullable=False, default='')
    activo = db.Column(db.Boolean, nullable=False, default=True)
    orden = db.Column(db.Integer, nullable=False)
    es_semilla = db.Column(db.Boolean, nullable=False, default=False)

