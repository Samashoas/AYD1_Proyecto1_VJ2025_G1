from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlalchemy.sql import func
import cx_Oracle

app = Flask(__name__)
# Hay que cambiarlo para que se conecte a la base de datos Oracle, así todos tenemos la misma configuración
app.config['SQLALCHEMY_DATABASE_URI'] = 'oracle+cx_oracle://user:password@host:port/dbname'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

class PAIS(db.Model):
    __tablename__ = 'PAIS'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), nullable=False)

class EXTENSION(db.Model):
    __tablename__ = 'EXTENSION'
    id = db.Column(db.Integer, primary_key=True)
    codigo = db.Column(db.String(6), nullable=False)
    id_pais = db.Column(db.Integer, db.ForeignKey('PAIS.id'), nullable=False)

class TELEFONO(db.Model):
    __tablename__ = 'TELEFONO'
    id = db.Column(db.Integer, primary_key=True)
    numero = db.Column(db.String(10), nullable=False)
    id_extension = db.Column(db.Integer, db.ForeignKey('EXTENSION.id'), nullable=False)

class INFO_USUARIO(db.Model):
    __tablename__ = 'INFO_USUARIO'
    id = db.Column(db.Integer, primary_key=True)
    correo = db.Column(db.String(50), nullable=False)
    nombre_usuario = db.Column(db.String(20), nullable=False)
    user_password = db.Column(db.String(100), nullable=False)
    verificado = db.Column(db.Integer, default=0)
    id_telefono = db.Column(db.Integer, db.ForeignKey('TELEFONO.id'), nullable=False)
    id_pais = db.Column(db.Integer, db.ForeignKey('PAIS.id'), nullable=False)

class USUARIO(db.Model):
    __tablename__ = 'USUARIO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), nullable=False)
    apellido = db.Column(db.String(50), nullable=False)
    id_info_usuario = db.Column(db.Integer, db.ForeignKey('INFO_USUARIO.id'), nullable=False)
    activo = db.Column(db.Integer, nullable=False)
    habilitado = db.Column(db.Integer, nullable=False, default=1)
    creation_date = db.Column(db.DateTime, default=func.sysdate())
    last_update = db.Column(db.DateTime, default=func.sysdate(), onupdate=func.sysdate())

class METODO_PAGO(db.Model):
    __tablename__ = 'METODO_PAGO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(15), nullable=False)

class TIPO_SERVICIO(db.Model):
    __tablename__ = 'TIPO_SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), nullable=False)

class SERVICIO(db.Model):
    __tablename__ = 'SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    precio_suscripcion = db.Column(db.Float, nullable=False)
    plan = db.Column(db.String(20), nullable=False)
    TIPO_SERVICIO_id = db.Column(db.Integer, db.ForeignKey('TIPO_SERVICIO.id'), nullable=False)

class SUSCRIPCION(db.Model):
    __tablename__ = 'SUSCRIPCION'
    id = db.Column(db.Integer, primary_key=True)
    fecha_inicio = db.Column(db.DateTime, nullable=False)
    fecha_fin = db.Column(db.DateTime, nullable=True)
    USUARIO_id = db.Column(db.Integer, db.ForeignKey('USUARIO.id'), nullable=False)
    SERVICIO_id = db.Column(db.Integer, db.ForeignKey('SERVICIO.id'), nullable=False)
    METODO_PAGO_id = db.Column(db.Integer, db.ForeignKey('METODO_PAGO.id'), nullable=False)