"""Store homepage announcements in MySQL."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql


revision = 'e341f0a8b621'
down_revision = 'd78c913f442a'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'anuncios',
        sa.Column('id', mysql.INTEGER(unsigned=True), autoincrement=True, nullable=False),
        sa.Column('titulo', sa.String(length=70), nullable=False),
        sa.Column('texto', sa.String(length=180), nullable=False),
        sa.Column('enlace', sa.String(length=300), nullable=False, server_default=''),
        sa.Column('imagen', sa.String(length=300), nullable=False, server_default=''),
        sa.Column('activo', sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column('orden', sa.Integer(), nullable=False),
        sa.Column('es_semilla', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('orden', name='uq_anuncios_orden'),
    )
    anuncios = sa.table(
        'anuncios',
        sa.column('id', mysql.INTEGER(unsigned=True)),
        sa.column('titulo', sa.String(length=70)),
        sa.column('texto', sa.String(length=180)),
        sa.column('enlace', sa.String(length=300)),
        sa.column('imagen', sa.String(length=300)),
        sa.column('activo', sa.Boolean()),
        sa.column('orden', sa.Integer()),
        sa.column('es_semilla', sa.Boolean()),
    )
    op.bulk_insert(anuncios, [
        {'id': 1, 'titulo': 'Se busca mecánico',
         'texto': 'En Jenna Car estamos buscando mecánico para nuestro equipo.',
         'enlace': '', 'imagen': '', 'activo': True, 'orden': 0, 'es_semilla': True},
        {'id': 2, 'titulo': 'Diagnósticos para viajes',
         'texto': 'Desde el 1 de diciembre, prepara tu vehículo para viajar con un diagnóstico preventivo en Jenna Car.',
         'enlace': '', 'imagen': '/diagnostico-viajes.png', 'activo': True, 'orden': 1, 'es_semilla': True},
    ])


def downgrade():
    op.drop_table('anuncios')

