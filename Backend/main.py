from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlalchemy.sql import func
from datetime import datetime, timedelta
import jwt
import cx_Oracle

app = Flask(__name__)
# Hay que cambiarlo para que se conecte a la base de datos Oracle, así todos tenemos la misma configuración
app.config['SQLALCHEMY_DATABASE_URI'] = 'oracle+cx_oracle://SYSTEM:1234@localhost:1521/?service_name=XE'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'clave_secreta_para_jwt'
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

# Configurar CORS para permitir solicitudes desde tu frontend
CORS(app)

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
    numero = db.Column(db.Numeric(10), nullable=False)  # Cambiado a Numeric para coincidir con BD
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
    update_date = db.Column(db.DateTime, default=func.sysdate(), onupdate=func.sysdate())

class CATEGORIA_SERVICIO(db.Model):
    __tablename__ = 'CATEGORIA_SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(20), nullable=False)

class TIEMPO_SERVICIO(db.Model):
    __tablename__ = 'TIEMPO_SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(20), nullable=False)

class TIPO_SERVICIO(db.Model):
    __tablename__ = 'TIPO_SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(50), nullable=False)
    descripccion = db.Column(db.String(255), nullable=False)
    id_categioria_servicio = db.Column(db.Integer, db.ForeignKey('CATEGORIA_SERVICIO.id'), nullable=False)

class SERVICIO(db.Model):
    __tablename__ = 'SERVICIO'
    id = db.Column(db.Integer, primary_key=True)
    precio_suscripcion = db.Column(db.Numeric, nullable=False)  # Cambiado de Float a Numeric
    id_tiempo_servicio = db.Column(db.Integer, db.ForeignKey('TIEMPO_SERVICIO.id'), nullable=False)
    id_tipo_servicio = db.Column(db.Integer, db.ForeignKey('TIPO_SERVICIO.id'), nullable=False)
    habilitado = db.Column(db.Integer, nullable=False, default=1)
    creation_date = db.Column(db.DateTime, default=func.sysdate())
    update_date = db.Column(db.DateTime, default=func.sysdate(), onupdate=func.sysdate())

class ESTADO_SUSCRIPCION(db.Model):
    __tablename__ = 'ESTADO_SUSCRIPCION'
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(20), nullable=False)

class TARJETAS(db.Model):
    __tablename__ = 'TARJETAS'
    ID = db.Column(db.Integer, primary_key=True)
    PROPIETARIO = db.Column(db.String(50), nullable=False)
    NUMERO_TARJETA = db.Column(db.String(16), nullable=False)
    TIPO_TARJETA = db.Column(db.String(1), nullable=False)
    CCV = db.Column(db.Integer, nullable=False)
    FECHA_EXPIRACION = db.Column(db.Date, nullable=False)
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIO.id'), nullable=False)

class METODO_PAGO(db.Model):
    __tablename__ = 'METODO_PAGO'
    ID = db.Column(db.Integer, primary_key=True)
    id_tarjeta = db.Column(db.Integer, db.ForeignKey('TARJETAS.ID'), nullable=False)

class CARTERA(db.Model):
    __tablename__ = 'CARTERA'
    ID = db.Column(db.Integer, primary_key=True)
    MONTO = db.Column(db.Numeric(10, 2), nullable=False)
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIO.id'), nullable=False)

class OPCIONES_PAGO(db.Model):
    __tablename__ = 'OPCIONES_PAGO'
    ID = db.Column(db.Integer, primary_key=True)
    NOMBRE = db.Column(db.String(20), nullable=False)
    id_cartera = db.Column(db.Integer, db.ForeignKey('CARTERA.ID'), nullable=True)
    id_metodo_pago = db.Column(db.Integer, db.ForeignKey('METODO_PAGO.ID'), nullable=True)

class HISTORIAL_RECARGAS(db.Model):
    __tablename__ = 'HISTORIAL_RECARGAS'
    ID = db.Column(db.Integer, primary_key=True)
    FECHA = db.Column(db.Date, nullable=False)
    MONTO = db.Column(db.Numeric(10, 2), nullable=False)
    id_cartera = db.Column(db.Integer, db.ForeignKey('CARTERA.ID'), nullable=False)
    id_metodo_pago = db.Column(db.Integer, db.ForeignKey('METODO_PAGO.ID'), nullable=False)

class HISTORIAL_TRANSACCION(db.Model):
    __tablename__ = 'HISTORIAL_TRANSACCION'
    ID = db.Column(db.Integer, primary_key=True)
    FECHA = db.Column(db.Date, nullable=False)
    MONTO = db.Column(db.Numeric(10, 2), nullable=False)
    id_opciones_pago = db.Column(db.Integer, db.ForeignKey('OPCIONES_PAGO.ID'), nullable=False)

class SUSCRIPCION(db.Model):
    __tablename__ = 'SUSCRIPCION'
    id = db.Column(db.Integer, primary_key=True)
    fecha_inicio = db.Column(db.Date, nullable=False)
    fecha_venc = db.Column(db.Date, nullable=False)  # Cambiado de fecha_fin a fecha_venc
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIO.id'), nullable=False)
    id_servicio = db.Column(db.Integer, db.ForeignKey('SERVICIO.id'), nullable=False)
    id_estado_suscripcion = db.Column(db.Integer, db.ForeignKey('ESTADO_SUSCRIPCION.id'), nullable=False)
    id_opciones_pago = db.Column(db.Integer, db.ForeignKey('OPCIONES_PAGO.ID'), nullable=False)

class HISTORIAL_SUSCRIPCION(db.Model):
    __tablename__ = 'HISTORIAL_SUSCRIPCION'
    ID = db.Column(db.Integer, primary_key=True)
    FECHA = db.Column(db.Date, nullable=False)
    MONTO = db.Column(db.Numeric(10, 2), nullable=False)
    id_suscripcion = db.Column(db.Integer, db.ForeignKey('SUSCRIPCION.id'), nullable=False)
    id_opciones_pago = db.Column(db.Integer, db.ForeignKey('OPCIONES_PAGO.ID'), nullable=False)

class NOTIFICACION(db.Model):
    __tablename__ = 'NOTIFICACION'
    ID = db.Column(db.Integer, primary_key=True)
    TIPO = db.Column(db.String(20), nullable=False)
    MENSAJE = db.Column(db.String(255), nullable=False)
    FECHA = db.Column(db.Date, default=func.sysdate())
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIO.id'), nullable=False)

'''
Funciones del sistema
'''

# Registro de un usuario
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    required_fields = ['nombre_completo', 'nombre_usuario', 'correo', 'password', 
                       'id_pais', 'numero', 'id_extension']
    
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'El campo {field} es requerido'}), 400
    
    # Separar nombre completo en nombre y apellido
    nombres_apellidos = data['nombre_completo'].strip().split()
    
    if len(nombres_apellidos) >= 4:  # 2 nombres y 2 apellidos
        nombre = ' '.join(nombres_apellidos[:2])
        apellido = ' '.join(nombres_apellidos[2:])
    elif len(nombres_apellidos) == 3:  # 1 nombre y 2 apellidos
        nombre = nombres_apellidos[0]
        apellido = ' '.join(nombres_apellidos[1:])
    elif len(nombres_apellidos) == 2:  # 1 nombre y 1 apellido
        nombre = nombres_apellidos[0]
        apellido = nombres_apellidos[1]
    else:
        return jsonify({'error': 'El nombre completo debe tener al menos 2 palabras'}), 400
    
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    
    try:
        # Método 1: Usando el procedimiento almacenado
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_register_new_user', [
                nombre,
                apellido,
                data['correo'],
                data['nombre_usuario'],
                hashed_password,
                0,  # verificado por defecto 0
                data['numero'],
                data['id_pais'],
                data['id_extension'],
                1   # habilitado por defecto 1
            ])
            conn.commit()
            return jsonify({'message': 'Usuario registrado exitosamente'}), 201
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            
            if error.code == 20001:  # Código personalizado para correo existente
                return jsonify({'error': 'El correo electrónico ya está registrado'}), 400
            elif error.code == 20002:  # Código personalizado para usuario existente
                return jsonify({'error': 'El nombre de usuario ya está registrado'}), 400
            elif error.code == 20003:  # Código personalizado para contraseña inválida
                return jsonify({'error': 'La contraseña no es válida'}), 400
            else:
                return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
        finally:
            cursor.close()
            conn.close()
 
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Login de un usuario, manejar con bearer token
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    required_fields = ['correo', 'password']
    
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Campo {field} es requerido'}), 400
    
    correo = data['correo']
    user_password = data['password']
    
    try:
        # FALLBACK PARA ADMIN - Sin modificar BD
        if correo == 'admin@gmail.com' and user_password == '123456':
            # Crear token JWT para admin
            token_payload = {
                'user_id': 999,  # ID temporal para admin
                'username': 'admin',
                'email': 'admin@gmail.com',
                'exp': datetime.utcnow() + timedelta(hours=24)
            }
            
            token = jwt.encode(token_payload, app.config['SECRET_KEY'], algorithm='HS256')
            
            return jsonify({
                'message': 'Login exitoso',
                'user': {
                    'id': 999,
                    'nombre': 'Administrador',
                    'apellido': 'Sistema',
                    'email': 'admin@gmail.com',
                    'nombre_usuario': 'admin',
                    'is_admin': True,
                    'token': token
                }
            }), 200
        
        # Buscar al usuario por correo (usuarios normales)
        info_usuario = INFO_USUARIO.query.filter_by(correo=correo).first()
        
        if not info_usuario:
            return jsonify({'error': 'Usuario no encontrado'}), 404
        
        # Verificar contraseña
        if not bcrypt.check_password_hash(info_usuario.user_password, user_password):
            return jsonify({'error': 'Contraseña incorrecta'}), 401
        
        # Obtener datos del usuario
        usuario = USUARIO.query.filter_by(id_info_usuario=info_usuario.id).first()
        
        if not usuario:
            return jsonify({'error': 'Datos de usuario incompletos'}), 404
        
        # Verificar si el usuario está activo y habilitado
        if usuario.activo == 0:
            return jsonify({'error': 'Tu cuenta está desactivada. Contacta al administrador.'}), 403
            
        if usuario.habilitado == 0:
            return jsonify({'error': 'Tu cuenta está suspendida. Contacta al administrador.'}), 403
        
        # Crear token JWT
        token_payload = {
            'user_id': usuario.id,
            'username': info_usuario.nombre_usuario,
            'email': info_usuario.correo,
            'exp': datetime.utcnow() + timedelta(hours=24)
        }
        
        token = jwt.encode(token_payload, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'message': 'Login exitoso',
            'user': {
                'id': usuario.id,
                'nombre': usuario.nombre,
                'apellido': usuario.apellido,
                'email': info_usuario.correo,
                'nombre_usuario': info_usuario.nombre_usuario,
                'is_admin': False,
                'token': token
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500
    
# Verificación de correo electrónico (versión simplificada)
@app.route('/api/email-verify', methods=['PUT'])
def verify_email():
    data = request.json
    
    if 'correo' not in data:
        return jsonify({'error': 'El correo electrónico es requerido'}), 400
        
    correo = data['correo']
    
    try:
        # Buscar al usuario por correo
        info_usuario = INFO_USUARIO.query.filter_by(correo=correo).first()
        
        if not info_usuario:
            return jsonify({'error': 'Correo no encontrado'}), 404
            
        # Verificar si ya está verificado
        if info_usuario.verificado == 1:
            return jsonify({'message': 'Esta cuenta ya ha sido verificada'}), 200
            
        # Obtener datos del usuario
        usuario = USUARIO.query.filter_by(id_info_usuario=info_usuario.id).first()
        
        if not usuario:
            return jsonify({'error': 'Usuario no encontrado'}), 404
            
        # Obtener datos de teléfono
        telefono = TELEFONO.query.filter_by(id=info_usuario.id_telefono).first()
        
        # Actualizar estado usando el procedimiento almacenado
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Usamos el procedimiento sp_update_user_info para actualizar solo el campo verificado
            cursor.callproc('sp_update_user_info', [
                usuario.id,                  # ID de usuario
                usuario.nombre,              # Mantener nombre actual
                usuario.apellido,            # Mantener apellido actual
                info_usuario.correo,         # Mantener correo actual
                info_usuario.nombre_usuario, # Mantener nombre de usuario actual
                info_usuario.user_password,  # Mantener contraseña actual
                1,                           # Cambiar verificado a 1
                telefono.numero,             # Mantener número actual
                info_usuario.id_pais,        # Mantener país actual
                telefono.id_extension        # Mantener extensión actual
            ])
            conn.commit()
            
            return jsonify({'message': 'Correo verificado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para solicitar recuperación de contraseña
@app.route('/api/reset-password/request', methods=['POST'])
def request_password_reset():
    data = request.json
    
    if 'correo' not in data:
        return jsonify({'error': 'El correo electrónico es requerido'}), 400
        
    correo = data['correo']
    
    try:
        # Verificar que el correo existe en la base de datos
        info_usuario = INFO_USUARIO.query.filter_by(correo=correo).first()
        
        if not info_usuario:
            # Por seguridad, no revelamos si el correo existe o no
            return jsonify({'message': 'Si el correo existe, recibirás instrucciones para restablecer tu contraseña'}), 200
            
        # Verificar si el usuario está activo y habilitado
        usuario = USUARIO.query.filter_by(id_info_usuario=info_usuario.id).first()
        
        if not usuario or usuario.habilitado == 0:
            # Por seguridad, damos el mismo mensaje aunque el usuario no exista o esté deshabilitado
            return jsonify({'message': 'Si el correo existe, recibirás instrucciones para restablecer tu contraseña'}), 200
            
        # En un sistema real, aquí enviaríamos un correo con un token
        # Para nuestra simulación, simplemente confirmamos que el correo existe y está listo para cambiar contraseña
        
        return jsonify({
            'message': 'Correo verificado. Puedes proceder a establecer una nueva contraseña',
            'email': correo,
            'status': 'ready_for_reset'
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para establecer la nueva contraseña
@app.route('/api/reset-password/confirm', methods=['PUT'])
def confirm_password_reset():
    data = request.json
    
    # Validar que todos los campos requeridos estén presentes
    required_fields = ['correo', 'password', 'confirmPassword']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'El campo {field} es requerido'}), 400
            
    correo = data['correo']
    password = data['password']
    confirm_password = data['confirmPassword']
    
    # Verificar que las contraseñas coincidan
    if password != confirm_password:
        return jsonify({'error': 'Las contraseñas no coinciden'}), 400
        
    # Validar longitud mínima de contraseña
    if len(password) < 8:
        return jsonify({'error': 'La contraseña debe tener al menos 8 caracteres'}), 400
    
    try:
        # Buscar al usuario por correo
        info_usuario = INFO_USUARIO.query.filter_by(correo=correo).first()
        
        if not info_usuario:
            return jsonify({'error': 'Correo no encontrado'}), 404
            
        # Verificar si el usuario está activo y habilitado
        usuario = USUARIO.query.filter_by(id_info_usuario=info_usuario.id).first()
        
        if not usuario:
            return jsonify({'error': 'Usuario no encontrado'}), 404
            
        if usuario.habilitado == 0:
            return jsonify({'error': 'Esta cuenta está deshabilitada. Contacte al administrador'}), 403
        
        # Encriptar la nueva contraseña
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        
        # Actualizar la contraseña en la base de datos
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Actualizar solo el campo de contraseña
            info_usuario.user_password = hashed_password
            db.session.commit()
            
            return jsonify({'message': 'Contraseña actualizada exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Parte de la gestión del perfil (y verificar correo jaja):
# Middleware para verificar token JWT
def verify_token(token):
    try:
        payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

# Obtener información del perfil del usuario logueado
@app.route('/api/user/profile', methods=['GET'])
def get_user_profile():
    try:
        # Verificar token
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.split(' ')[1]
        payload = verify_token(token)
        
        if not payload:
            return jsonify({'error': 'Token inválido o expirado'}), 401
        
        user_id = payload['user_id']
        
        # Consultar información del usuario
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    u.id,
                    u.nombre,
                    u.apellido,
                    iu.correo,
                    iu.nombre_usuario,
                    iu.verificado,
                    u.activo,
                    u.habilitado,
                    t.numero,
                    e.codigo,
                    iu.id_pais,
                    t.id_extension,
                    p.nombre AS pais,
                    u.creation_date,
                    u.update_date
                FROM USUARIO u
                JOIN INFO_USUARIO iu ON u.id_info_usuario = iu.id
                JOIN TELEFONO t ON iu.id_telefono = t.id
                JOIN EXTENSION e ON t.id_extension = e.id
                JOIN PAIS p ON iu.id_pais = p.id
                WHERE u.id = :user_id AND u.habilitado = 1
            """, {'user_id': user_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            
            columns = [col[0].lower() for col in cursor.description]
            user_dict = dict(zip(columns, row))
            
            user_data = {
                'id': user_dict['id'],
                'nombre': user_dict['nombre'],
                'apellido': user_dict['apellido'],
                'email': user_dict['correo'],
                'username': user_dict['nombre_usuario'],
                'verificado': bool(user_dict['verificado']),
                'activo': bool(user_dict['activo']),
                'habilitado': bool(user_dict['habilitado']),
                'telefono': user_dict['numero'],
                'codigo_pais': user_dict['codigo'],
                'id_pais': user_dict['id_pais'],
                'id_extension': user_dict['id_extension'],
                'pais': user_dict['pais'],
                'fecha_registro': user_dict['creation_date'].isoformat() if user_dict['creation_date'] else None,
                'fecha_actualizacion': user_dict['update_date'].isoformat() if user_dict['update_date'] else None
            }
            
            return jsonify({'user': user_data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener perfil: {str(e)}'}), 500

# Actualizar información del perfil del usuario
@app.route('/api/user/profile', methods=['PUT'])
def update_user_profile():
    try:
        # Verificar token
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.split(' ')[1]
        payload = verify_token(token)
        
        if not payload:
            return jsonify({'error': 'Token inválido o expirado'}), 401
        
        user_id = payload['user_id']
        data = request.json
        
        required_fields = ['nombre', 'apellido', 'correo', 'nombre_usuario', 'id_pais', 'numero', 'id_extension']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        # Obtener contraseña actual si no se proporciona nueva
        password_to_use = data.get('password')
        if not password_to_use:
            info_usuario = INFO_USUARIO.query.join(USUARIO).filter(USUARIO.id == user_id).first()
            if not info_usuario:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            password_to_use = info_usuario.user_password
        else:
            # Encriptar nueva contraseña
            password_to_use = bcrypt.generate_password_hash(password_to_use).decode('utf-8')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_update_user_info', [
                user_id,
                data['nombre'],
                data['apellido'],
                data['correo'],
                data['nombre_usuario'],
                password_to_use,
                data.get('verificado', 0),  # Mantenemos el estado actual de verificación
                data['numero'],
                data['id_pais'],
                data['id_extension']
            ])
            conn.commit()
            
            return jsonify({'message': 'Perfil actualizado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            
            if error.code == 20001:
                return jsonify({'error': 'El correo electrónico ya está en uso'}), 400
            elif error.code == 20002:
                return jsonify({'error': 'El nombre de usuario ya está en uso'}), 400
            else:
                return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al actualizar perfil: {str(e)}'}), 500

# Verificar correo electrónico del usuario logueado
@app.route('/api/user/verify-email', methods=['PUT'])
def verify_user_email():
    try:
        # Verificar token
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.split(' ')[1]
        payload = verify_token(token)
        
        if not payload:
            return jsonify({'error': 'Token inválido o expirado'}), 401
        
        user_id = payload['user_id']
        
        # Buscar al usuario por ID
        usuario = USUARIO.query.filter_by(id=user_id, habilitado=1).first()
        
        if not usuario:
            return jsonify({'error': 'Usuario no encontrado'}), 404
            
        info_usuario = INFO_USUARIO.query.filter_by(id=usuario.id_info_usuario).first()
        
        if not info_usuario:
            return jsonify({'error': 'Información de usuario no encontrada'}), 404
            
        # Verificar si ya está verificado
        if info_usuario.verificado == 1:
            return jsonify({'message': 'Tu cuenta ya ha sido verificada'}), 200
            
        # Obtener datos de teléfono
        telefono = TELEFONO.query.filter_by(id=info_usuario.id_telefono).first()
        
        # Actualizar estado usando el procedimiento almacenado
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Usamos el procedimiento sp_update_user_info para actualizar solo el campo verificado
            cursor.callproc('sp_update_user_info', [
                usuario.id,                  # ID de usuario
                usuario.nombre,              # Mantener nombre actual
                usuario.apellido,            # Mantener apellido actual
                info_usuario.correo,         # Mantener correo actual
                info_usuario.nombre_usuario, # Mantener nombre de usuario actual
                info_usuario.user_password,  # Mantener contraseña actual
                1,                           # Cambiar verificado a 1
                telefono.numero,             # Mantener número actual
                info_usuario.id_pais,        # Mantener país actual
                telefono.id_extension        # Mantener extensión actual
            ])
            conn.commit()
            
            return jsonify({'message': 'Correo verificado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al verificar correo: {str(e)}'}), 500


'''
Endpoints administrador - Gestión de usuarios
'''
# Obtener todos los usuarios registrados
@app.route('/api/admin/users', methods=['GET'])
def get_all_users():
    try:
        # Verificar que sea admin (opcional, puedes agregar middleware)
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        # Consultar usuarios usando la vista
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    u.id,
                    u.nombre,
                    u.apellido,
                    iu.correo,
                    iu.nombre_usuario,
                    iu.verificado,
                    u.activo,
                    u.habilitado,
                    t.numero,
                    e.codigo,
                    p.nombre AS pais,
                    u.creation_date,
                    u.update_date
                FROM USUARIO u
                JOIN INFO_USUARIO iu ON u.id_info_usuario = iu.id
                JOIN TELEFONO t ON iu.id_telefono = t.id
                JOIN EXTENSION e ON t.id_extension = e.id
                JOIN PAIS p ON iu.id_pais = p.id
                ORDER BY u.creation_date DESC
            """)
            
            columns = [col[0].lower() for col in cursor.description]
            users = []
            
            for row in cursor.fetchall():
                user_dict = dict(zip(columns, row))
                users.append({
                    'id': user_dict['id'],
                    'nombre': user_dict['nombre'],
                    'apellido': user_dict['apellido'],
                    'email': user_dict['correo'],
                    'username': user_dict['nombre_usuario'],
                    'verificado': bool(user_dict['verificado']),
                    'activo': bool(user_dict['activo']),
                    'habilitado': bool(user_dict['habilitado']),
                    'telefono': user_dict['numero'],
                    'codigo_pais': user_dict['codigo'],
                    'pais': user_dict['pais'],
                    'fecha_registro': user_dict['creation_date'].isoformat() if user_dict['creation_date'] else None,
                    'fecha_actualizacion': user_dict['update_date'].isoformat() if user_dict['update_date'] else None
                })
            
            return jsonify({
                'users': users,
                'total': len(users)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener usuarios: {str(e)}'}), 500

# Obtener un usuario específico
@app.route('/api/admin/users/<int:user_id>', methods=['GET'])
def get_user_by_id(user_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    u.id,
                    u.nombre,
                    u.apellido,
                    iu.correo,
                    iu.nombre_usuario,
                    iu.verificado,
                    u.activo,
                    u.habilitado,
                    t.numero,
                    e.codigo,
                    iu.id_pais,
                    t.id_extension,
                    p.nombre AS pais
                FROM USUARIO u
                JOIN INFO_USUARIO iu ON u.id_info_usuario = iu.id
                JOIN TELEFONO t ON iu.id_telefono = t.id
                JOIN EXTENSION e ON t.id_extension = e.id
                JOIN PAIS p ON iu.id_pais = p.id
                WHERE u.id = :user_id
            """, {'user_id': user_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            
            columns = [col[0].lower() for col in cursor.description]
            user_dict = dict(zip(columns, row))
            
            user_data = {
                'id': user_dict['id'],
                'nombre': user_dict['nombre'],
                'apellido': user_dict['apellido'],
                'email': user_dict['correo'],
                'username': user_dict['nombre_usuario'],
                'verificado': bool(user_dict['verificado']),
                'activo': bool(user_dict['activo']),
                'habilitado': bool(user_dict['habilitado']),
                'telefono': user_dict['numero'],
                'codigo_pais': user_dict['codigo'],
                'id_pais': user_dict['id_pais'],
                'id_extension': user_dict['id_extension'],
                'pais': user_dict['pais']
            }
            
            return jsonify({'user': user_data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener usuario: {str(e)}'}), 500

# Actualizar información de usuario
@app.route('/api/admin/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    try:
        data = request.json
        required_fields = ['nombre', 'apellido', 'correo', 'nombre_usuario', 'id_pais', 'numero', 'id_extension']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        # Obtener contraseña actual si no se proporciona nueva
        password_to_use = data.get('password')
        if not password_to_use:
            info_usuario = INFO_USUARIO.query.join(USUARIO).filter(USUARIO.id == user_id).first()
            if not info_usuario:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            password_to_use = info_usuario.user_password
        else:
            # Encriptar nueva contraseña
            password_to_use = bcrypt.generate_password_hash(password_to_use).decode('utf-8')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_update_user_info', [
                user_id,
                data['nombre'],
                data['apellido'],
                data['correo'],
                data['nombre_usuario'],
                password_to_use,
                data.get('verificado', 1),
                data['numero'],
                data['id_pais'],
                data['id_extension']
            ])
            conn.commit()
            
            return jsonify({'message': 'Usuario actualizado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            
            if error.code == 20001:
                return jsonify({'error': 'El correo electrónico ya está en uso'}), 400
            elif error.code == 20002:
                return jsonify({'error': 'El nombre de usuario ya está en uso'}), 400
            else:
                return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al actualizar usuario: {str(e)}'}), 500

# Activar/Desactivar usuario
@app.route('/api/admin/users/<int:user_id>/toggle-status', methods=['PUT'])
def toggle_user_status(user_id):
    try:
        data = request.json
        if 'activo' not in data:
            return jsonify({'error': 'Campo activo es requerido'}), 400
        
        activo = 1 if data['activo'] else 0
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_toggle_user_status', [user_id, activo])
            conn.commit()
            
            status = "activado" if activo else "desactivado"
            return jsonify({'message': f'Usuario {status} exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al cambiar estado del usuario: {str(e)}'}), 500

# Eliminar usuario (lógicamente)
@app.route('/api/admin/users/<int:user_id>/delete', methods=['PUT'])
def delete_user_logically(user_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_logic_delete_user', [user_id, 0])  # 0 = deshabilitado
            conn.commit()
            
            return jsonify({'message': 'Usuario eliminado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al eliminar usuario: {str(e)}'}), 500

'''
Endpoints administrador - Gestión de suscripciones
'''

# Obtener todas las suscripciones del sistema
@app.route('/api/admin/subscriptions', methods=['GET'])
def get_all_subscriptions():
    try:
        # Verificar que sea admin
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        # Parámetros de filtrado opcionales
        status_filter = request.args.get('status')
        service_type_filter = request.args.get('service_type')
        date_filter = request.args.get('date')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query base para obtener todas las suscripciones con información detallada
            base_query = """
                SELECT 
                    s.id as subscription_id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    es.nombre as estado_suscripcion,
                    u.id as usuario_id,
                    u.nombre as usuario_nombre,
                    u.apellido as usuario_apellido,
                    iu.correo as usuario_email,
                    iu.nombre_usuario,
                    serv.id as servicio_id,
                    serv.precio_suscripcion,
                    ts.nombre as tipo_servicio_nombre,
                    ts.descripccion as tipo_servicio_descripcion,
                    cs.nombre as categoria_servicio,
                    tiempo.nombre as tiempo_servicio,
                    op.nombre as metodo_pago,
                    s.id_opciones_pago
                FROM SUSCRIPCION s
                JOIN USUARIO u ON s.id_usuario = u.id
                JOIN INFO_USUARIO iu ON u.id_info_usuario = iu.id
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON serv.id_tiempo_servicio = tiempo.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                LEFT JOIN OPCIONES_PAGO op ON s.id_opciones_pago = op.id
                WHERE u.habilitado = 1
            """
            
            # Agregar filtros dinámicamente
            filters = []
            params = {}
            
            if status_filter:
                filters.append("es.nombre = :status_filter")
                params['status_filter'] = status_filter
            
            if service_type_filter:
                filters.append("cs.nombre = :service_type_filter")
                params['service_type_filter'] = service_type_filter
            
            if date_filter:
                # Filtrar por año-mes (formato YYYY-MM)
                filters.append("TO_CHAR(s.fecha_venc, 'YYYY-MM') = :date_filter")
                params['date_filter'] = date_filter
            
            if filters:
                base_query += " AND " + " AND ".join(filters)
            
            base_query += " ORDER BY s.fecha_inicio DESC"
            
            cursor.execute(base_query, params)
            
            columns = [col[0].lower() for col in cursor.description]
            subscriptions = []
            
            for row in cursor.fetchall():
                sub_dict = dict(zip(columns, row))
                subscriptions.append({
                    'id': sub_dict['subscription_id'],
                    'fecha_inicio': sub_dict['fecha_inicio'].isoformat() if sub_dict['fecha_inicio'] else None,
                    'fecha_vencimiento': sub_dict['fecha_venc'].isoformat() if sub_dict['fecha_venc'] else None,
                    'estado': sub_dict['estado_suscripcion'],
                    'usuario': {
                        'id': sub_dict['usuario_id'],
                        'nombre': sub_dict['usuario_nombre'],
                        'apellido': sub_dict['usuario_apellido'],
                        'email': sub_dict['usuario_email'],
                        'username': sub_dict['nombre_usuario']
                    },
                    'servicio': {
                        'id': sub_dict['servicio_id'],
                        'precio': float(sub_dict['precio_suscripcion']),
                        'tipo_servicio': sub_dict['tipo_servicio_nombre'],
                        'descripcion': sub_dict['tipo_servicio_descripcion'],
                        'categoria': sub_dict['categoria_servicio'],
                        'duracion': sub_dict['tiempo_servicio']
                    },
                    'metodo_pago': sub_dict['metodo_pago'] or 'No especificado',
                    'id_opciones_pago': sub_dict['id_opciones_pago']
                })
            
            return jsonify({
                'subscriptions': subscriptions,
                'total': len(subscriptions)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener suscripciones: {str(e)}'}), 500

# Obtener estadísticas de suscripciones
@app.route('/api/admin/subscriptions/stats', methods=['GET'])
def get_subscription_stats():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Total de suscripciones por estado
            cursor.execute("""
                SELECT 
                    es.nombre as estado,
                    COUNT(s.id) as total
                FROM SUSCRIPCION s
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN USUARIO u ON s.id_usuario = u.id
                WHERE u.habilitado = 1
                GROUP BY es.nombre
                ORDER BY total DESC
            """)
            
            states_stats = []
            for row in cursor.fetchall():
                states_stats.append({
                    'estado': row[0],
                    'total': row[1]
                })
            
            # Total de suscripciones por categoría
            cursor.execute("""
                SELECT 
                    cs.nombre as categoria,
                    COUNT(s.id) as total,
                    SUM(serv.precio_suscripcion) as ingresos_totales
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN USUARIO u ON s.id_usuario = u.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE u.habilitado = 1 AND es.nombre = 'ACTIVA'
                GROUP BY cs.nombre
                ORDER BY total DESC
            """)
            
            categories_stats = []
            for row in cursor.fetchall():
                categories_stats.append({
                    'categoria': row[0],
                    'total': row[1],
                    'ingresos': float(row[2]) if row[2] else 0
                })
            
            # Suscripciones próximas a vencer (en los próximos 30 días)
            cursor.execute("""
                SELECT COUNT(s.id) as total_expiring
                FROM SUSCRIPCION s
                JOIN USUARIO u ON s.id_usuario = u.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE u.habilitado = 1 
                AND es.nombre = 'ACTIVA'
                AND s.fecha_venc BETWEEN SYSDATE AND SYSDATE + 30
            """)
            
            expiring_count = cursor.fetchone()[0]
            
            return jsonify({
                'by_status': states_stats,
                'by_category': categories_stats,
                'expiring_soon': expiring_count
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener estadísticas: {str(e)}'}), 500

# Obtener una suscripción específica
@app.route('/api/admin/subscriptions/<int:subscription_id>', methods=['GET'])
def get_subscription_by_id(subscription_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    s.id_usuario,
                    s.id_servicio,
                    s.id_estado_suscripcion,
                    s.id_opciones_pago,
                    es.nombre as estado_nombre,
                    u.nombre as usuario_nombre,
                    u.apellido as usuario_apellido,
                    iu.correo as usuario_email,
                    ts.nombre as tipo_servicio,
                    cs.nombre as categoria_servicio
                FROM SUSCRIPCION s
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN USUARIO u ON s.id_usuario = u.id
                JOIN INFO_USUARIO iu ON u.id_info_usuario = iu.id
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                WHERE s.id = :subscription_id AND u.habilitado = 1
            """, {'subscription_id': subscription_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Suscripción no encontrada'}), 404
            
            columns = [col[0].lower() for col in cursor.description]
            sub_dict = dict(zip(columns, row))
            
            subscription_data = {
                'id': sub_dict['id'],
                'fecha_inicio': sub_dict['fecha_inicio'].isoformat() if sub_dict['fecha_inicio'] else None,
                'fecha_vencimiento': sub_dict['fecha_venc'].isoformat() if sub_dict['fecha_venc'] else None,
                'id_usuario': sub_dict['id_usuario'],
                'id_servicio': sub_dict['id_servicio'],
                'id_estado': sub_dict['id_estado_suscripcion'],
                'id_opciones_pago': sub_dict['id_opciones_pago'],
                'estado': sub_dict['estado_nombre'],
                'usuario_nombre': sub_dict['usuario_nombre'],
                'usuario_apellido': sub_dict['usuario_apellido'],
                'usuario_email': sub_dict['usuario_email'],
                'tipo_servicio': sub_dict['tipo_servicio'],
                'categoria_servicio': sub_dict['categoria_servicio']
            }
            
            return jsonify({'subscription': subscription_data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener suscripción: {str(e)}'}), 500

# Actualizar estado de suscripción
@app.route('/api/admin/subscriptions/<int:subscription_id>/status', methods=['PUT'])
def update_subscription_status(subscription_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        data = request.json
        if 'estado_id' not in data:
            return jsonify({'error': 'Estado es requerido'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la suscripción existe
            cursor.execute("""
                SELECT COUNT(*) FROM SUSCRIPCION s
                JOIN USUARIO u ON s.id_usuario = u.id
                WHERE s.id = :subscription_id AND u.habilitado = 1
            """, {'subscription_id': subscription_id})
            
            if cursor.fetchone()[0] == 0:
                return jsonify({'error': 'Suscripción no encontrada'}), 404
            
            # Actualizar estado
            cursor.execute("""
                UPDATE SUSCRIPCION 
                SET id_estado_suscripcion = :estado_id
                WHERE id = :subscription_id
            """, {
                'estado_id': data['estado_id'],
                'subscription_id': subscription_id
            })
            
            conn.commit()
            
            return jsonify({'message': 'Estado de suscripción actualizado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al actualizar estado: {str(e)}'}), 500

# Obtener opciones para filtros
@app.route('/api/admin/subscriptions/filter-options', methods=['GET'])
def get_filter_options():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener estados de suscripción
            cursor.execute("SELECT id, nombre FROM ESTADO_SUSCRIPCION ORDER BY nombre")
            estados = []
            for row in cursor.fetchall():
                estados.append({
                    'id': row[0],
                    'nombre': row[1]
                })
            
            # Obtener categorías de servicio
            cursor.execute("SELECT id, nombre FROM CATEGORIA_SERVICIO ORDER BY nombre")
            categorias = []
            for row in cursor.fetchall():
                categorias.append({
                    'id': row[0],
                    'nombre': row[1]
                })
            
            return jsonify({
                'estados': estados,
                'categorias': categorias
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener opciones de filtro: {str(e)}'}), 500

'''
Endpoints administrador - Gestión de servicios
'''

# Obtener todos los servicios disponibles
@app.route('/api/admin/services', methods=['GET'])
def get_all_services():
    try:
        # Verificar que sea admin
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        # Consultar servicios con sus relaciones
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id,
                    s.precio_suscripcion,
                    s.habilitado,
                    s.creation_date,
                    s.update_date,
                    ts.nombre AS tipo_servicio_nombre,
                    ts.descripccion AS tipo_servicio_descripcion,
                    ts.id AS tipo_servicio_id,
                    cs.nombre AS categoria_nombre,
                    cs.id AS categoria_id,
                    tiempo.nombre AS tiempo_nombre,
                    tiempo.id AS tiempo_id
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON s.id_tiempo_servicio = tiempo.id
                ORDER BY s.creation_date DESC
            """)
            
            columns = [col[0].lower() for col in cursor.description]
            services = []
            
            for row in cursor.fetchall():
                service_dict = dict(zip(columns, row))
                services.append({
                    'id': service_dict['id'],
                    'precio': service_dict['precio_suscripcion'],
                    'habilitado': bool(service_dict['habilitado']),
                    'fecha_creacion': service_dict['creation_date'].isoformat() if service_dict['creation_date'] else None,
                    'fecha_actualizacion': service_dict['update_date'].isoformat() if service_dict['update_date'] else None,
                    'tipo_servicio': {
                        'id': service_dict['tipo_servicio_id'],
                        'nombre': service_dict['tipo_servicio_nombre'],
                        'descripcion': service_dict['tipo_servicio_descripcion']
                    },
                    'categoria': {
                        'id': service_dict['categoria_id'],
                        'nombre': service_dict['categoria_nombre']
                    },
                    'tiempo': {
                        'id': service_dict['tiempo_id'],
                        'nombre': service_dict['tiempo_nombre']
                    }
                })
            
            return jsonify({
                'services': services,
                'total': len(services)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener servicios: {str(e)}'}), 500

# Obtener categorías de servicios
@app.route('/api/admin/categories', methods=['GET'])
def get_categories():
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT id, nombre FROM CATEGORIA_SERVICIO ORDER BY nombre")
            
            categories = []
            for row in cursor.fetchall():
                categories.append({
                    'id': row[0],
                    'nombre': row[1]
                })
            
            return jsonify({'categories': categories}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener categorías: {str(e)}'}), 500

# Obtener tiempos de servicio
@app.route('/api/admin/service-times', methods=['GET'])
def get_service_times():
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT id, nombre FROM TIEMPO_SERVICIO ORDER BY id")
            
            times = []
            for row in cursor.fetchall():
                times.append({
                    'id': row[0],
                    'nombre': row[1]
                })
            
            return jsonify({'times': times}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener tiempos de servicio: {str(e)}'}), 500

# Crear nuevo servicio
@app.route('/api/admin/services', methods=['POST'])
def create_service():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        data = request.json
        required_fields = ['nombre', 'descripcion', 'precio', 'id_categoria', 'id_tiempo']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Primero crear el tipo de servicio
            cursor.callproc('sp_register_new_TypeService', [
                data['nombre'],
                data['descripcion'], 
                data['id_categoria']
            ])
            
            # Obtener el ID del tipo de servicio recién creado
            cursor.execute("SELECT tipo_servicio_seq.CURRVAL FROM dual")
            tipo_servicio_id = cursor.fetchone()[0]
            
            # Luego crear el servicio
            cursor.callproc('sp_register_new_service', [
                float(data['precio']),
                data['id_tiempo'],
                tipo_servicio_id
            ])
            
            conn.commit()
            return jsonify({'message': 'Servicio creado exitosamente'}), 201
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al crear servicio: {str(e)}'}), 500

# Obtener un servicio específico
@app.route('/api/admin/services/<int:service_id>', methods=['GET'])
def get_service_by_id(service_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id,
                    s.precio_suscripcion,
                    s.habilitado,
                    s.id_tiempo_servicio,
                    s.id_tipo_servicio,
                    ts.nombre AS tipo_servicio_nombre,
                    ts.descripccion AS tipo_servicio_descripcion,
                    ts.id_categioria_servicio
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                WHERE s.id = :service_id
            """, {'service_id': service_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Servicio no encontrado'}), 404
            
            columns = [col[0].lower() for col in cursor.description]
            service_dict = dict(zip(columns, row))
            
            service_data = {
                'id': service_dict['id'],
                'precio': service_dict['precio_suscripcion'],
                'habilitado': bool(service_dict['habilitado']),
                'id_tiempo': service_dict['id_tiempo_servicio'],
                'id_tipo_servicio': service_dict['id_tipo_servicio'],
                'nombre': service_dict['tipo_servicio_nombre'],
                'descripcion': service_dict['tipo_servicio_descripcion'],
                'id_categoria': service_dict['id_categioria_servicio']
            }
            
            return jsonify({'service': service_data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener servicio: {str(e)}'}), 500

# Actualizar servicio
@app.route('/api/admin/services/<int:service_id>', methods=['PUT'])
def update_service(service_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        data = request.json
        required_fields = ['nombre', 'descripcion', 'precio', 'id_categoria', 'id_tiempo']
        
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Usar el procedimiento de actualización
            cursor.callproc('sp_update_service_info', [
                service_id,
                data['nombre'],
                data['descripcion'],
                data['id_categoria'],
                float(data['precio']),
                data['id_tiempo']
            ])
            
            conn.commit()
            return jsonify({'message': 'Servicio actualizado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al actualizar servicio: {str(e)}'}), 500

# Eliminar servicio (lógicamente)
@app.route('/api/admin/services/<int:service_id>/delete', methods=['PUT'])
def delete_service_logically(service_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_logic_delete_service', [service_id, 0])  # 0 = deshabilitado
            conn.commit()
            
            return jsonify({'message': 'Servicio eliminado exitosamente'}), 200
            
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            conn.rollback()
            return jsonify({'error': f'Error en la base de datos: {error.message}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al eliminar servicio: {str(e)}'}), 500

'''
Endpoints administrador - Panel de control (4 gráficas principales)
'''
# Obtener número de usuarios
@app.route('/api/admin/metrics/users-count', methods=['GET'])
def get_users_count():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Usuarios por mes en los últimos 6 meses
            cursor.execute("""
                SELECT 
                    TO_CHAR(creation_date, 'YYYY-MM') as mes,
                    COUNT(*) as total_usuarios
                FROM USUARIO 
                WHERE habilitado = 1 
                AND creation_date >= ADD_MONTHS(SYSDATE, -6)
                GROUP BY TO_CHAR(creation_date, 'YYYY-MM')
                ORDER BY mes
            """)
            
            data = []
            for row in cursor.fetchall():
                if row[0]:  # Verificar que el mes no sea nulo
                    year, month = row[0].split('-')
                    month_names = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
                                  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
                    month_name = month_names[int(month) - 1]
                    
                    data.append({
                        'mes': f"{month_name} {year}",
                        'usuarios': row[1]
                    })
            return jsonify({'data': data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener usuarios: {str(e)}'}), 500

# Obtener servicios más suscritos
@app.route('/api/admin/metrics/top-services', methods=['GET'])
def get_top_subscribed_services():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener servicios con más variaciones de precio (simulando suscripciones)
            cursor.execute("""
                SELECT 
                    ts.nombre as servicio_nombre,
                    COUNT(s.id) as total_suscripciones,
                    AVG(s.precio_suscripcion) as precio_promedio
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                WHERE s.habilitado = 1
                GROUP BY ts.nombre
                ORDER BY total_suscripciones DESC, precio_promedio DESC
                FETCH FIRST 5 ROWS ONLY
            """)
            
            data = []
            for row in cursor.fetchall():
                data.append({
                    'servicio': row[0],
                    'suscripciones': row[1],  # Simular más suscripciones
                    'precio': float(row[2])
                })
            
            return jsonify({'data': data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener servicios suscritos: {str(e)}'}), 500

# Obtener ingresos por mes
@app.route('/api/admin/metrics/monthly-revenue', methods=['GET'])
def get_monthly_revenue():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Calcular ingresos estimados basados en servicios
            cursor.execute("""
                SELECT 
                    TO_CHAR(s.creation_date, 'YYYY-MM') as mes,
                    SUM(s.precio_suscripcion) as ingresos_estimados
                FROM SERVICIO s
                WHERE s.habilitado = 1
                AND s.creation_date >= ADD_MONTHS(SYSDATE, -6)
                GROUP BY TO_CHAR(s.creation_date, 'YYYY-MM')
                ORDER BY mes
            """)
            
            data = []
            for row in cursor.fetchall():
                if row[0]:  # Verificar que el mes no sea nulo
                    year, month = row[0].split('-')
                    month_names = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
                                  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
                    month_name = month_names[int(month) - 1]
                    
                    data.append({
                        'mes': f"{month_name} {year}",
                        'ingresos': float(row[1]) if row[1] else 0
                    })            
            return jsonify({'data': data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener ingresos: {str(e)}'}), 500

# Obtener suscripciones activas/inactivas
@app.route('/api/admin/metrics/subscriptions-status', methods=['GET'])
def get_subscriptions_status():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    es.nombre as estado_suscripcion,
                    COUNT(s.id) as total_suscripciones
                FROM SUSCRIPCION s
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN USUARIO u ON s.id_usuario = u.id
                WHERE u.habilitado = 1
                GROUP BY es.nombre
                ORDER BY total_suscripciones DESC
            """)
            
            data = []
            for row in cursor.fetchall():
                # Mapear los nombres de estados a algo más claro para la gráfica
                estado_display = row[0]
                if estado_display.upper() == 'ACTIVA':
                    estado_display = 'Activas'
                elif estado_display.upper() == 'INACTIVA':
                    estado_display = 'Inactivas'
                elif estado_display.upper() == 'CANCELADA':
                    estado_display = 'Canceladas'
                elif estado_display.upper() == 'VENCIDA':
                    estado_display = 'Vencidas'
                
                data.append({
                    'estado': estado_display,
                    'cantidad': row[1]
                })
            
            # Si no hay datos, crear estructura básica para la gráfica
            if not data:
                data = [
                    {'estado': 'Activas', 'cantidad': 0},
                    {'estado': 'Inactivas', 'cantidad': 0}
                ]
            
            return jsonify({'data': data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener estado de suscripciones: {str(e)}'}), 500
    
'''
Endpoints extras(?)
'''
# Endpoint para obtener países
@app.route('/api/paises', methods=['GET'])
def get_paises():
    try:
        paises = PAIS.query.all()
        paises_list = [{'id': pais.id, 'nombre': pais.nombre} for pais in paises]
        return jsonify(paises_list), 200
    except Exception as e:
        return jsonify({'error': f'Error obteniendo países: {str(e)}'}), 500

# Endpoint para obtener extensiones telefónicas
@app.route('/api/extensiones', methods=['GET'])
def get_extensiones():
    try:
        extensiones = EXTENSION.query.all()
        extensiones_list = [{
            'id': ext.id, 
            'codigo': ext.codigo, 
            'id_pais': ext.id_pais
        } for ext in extensiones]
        return jsonify(extensiones_list), 200
    except Exception as e:
        return jsonify({'error': f'Error obteniendo extensiones: {str(e)}'}), 500

'''
Endpoints Usuario - Métodos de Pago y Cartera Digital
'''

# Obtener cartera del usuario
@app.route('/api/user/wallet', methods=['GET'])
def get_user_wallet():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        # Decodificar token
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Buscar cartera del usuario
            cursor.execute("""
                SELECT ID, MONTO, id_usuario 
                FROM CARTERA 
                WHERE id_usuario = :user_id
            """, {'user_id': user_id})
            
            cartera = cursor.fetchone()
            
            if not cartera:
                # Crear cartera si no existe
                cursor.execute("""
                    INSERT INTO CARTERA (ID, MONTO, id_usuario) 
                    VALUES (cartera_seq.NEXTVAL, 0.00, :user_id)
                """, {'user_id': user_id})
                conn.commit()
                
                # Obtener la cartera recién creada
                cursor.execute("""
                    SELECT ID, MONTO, id_usuario 
                    FROM CARTERA 
                    WHERE id_usuario = :user_id
                """, {'user_id': user_id})
                cartera = cursor.fetchone()
            
            return jsonify({
                'wallet': {
                    'id': cartera[0],
                    'saldo': float(cartera[1]),
                    'usuario_id': cartera[2]
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener cartera: {str(e)}'}), 500

# Recargar cartera
@app.route('/api/user/wallet/recharge', methods=['POST'])
def recharge_wallet():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        data = request.json
        
        if 'monto' not in data or 'id_metodo_pago' not in data:
            return jsonify({'error': 'Monto y método de pago son requeridos'}), 400
        
        monto = float(data['monto'])
        id_metodo_pago = int(data['id_metodo_pago'])
        
        if monto <= 0:
            return jsonify({'error': 'El monto debe ser mayor a 0'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el método de pago pertenezca al usuario
            cursor.execute("""
                SELECT mp.ID 
                FROM METODO_PAGO mp
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE mp.ID = :metodo_id AND t.id_usuario = :user_id
            """, {'metodo_id': id_metodo_pago, 'user_id': user_id})
            
            if not cursor.fetchone():
                return jsonify({'error': 'Método de pago no válido'}), 400
            
            # Obtener cartera del usuario
            cursor.execute("""
                SELECT ID, MONTO 
                FROM CARTERA 
                WHERE id_usuario = :user_id
            """, {'user_id': user_id})
            
            cartera = cursor.fetchone()
            if not cartera:
                return jsonify({'error': 'Cartera no encontrada'}), 404
            
            cartera_id = cartera[0]
            saldo_actual = float(cartera[1])
            nuevo_saldo = saldo_actual + monto
            
            # Actualizar saldo de la cartera
            cursor.execute("""
                UPDATE CARTERA 
                SET MONTO = :nuevo_saldo 
                WHERE ID = :cartera_id
            """, {'nuevo_saldo': nuevo_saldo, 'cartera_id': cartera_id})
            
            # Registrar la recarga en el historial
            cursor.execute("""
                INSERT INTO HISTORIAL_RECARGAS (ID, FECHA, MONTO, id_cartera, id_metodo_pago)
                VALUES (historial_recargas_seq.NEXTVAL, SYSDATE, :monto, :cartera_id, :metodo_id)
            """, {
                'monto': monto,
                'cartera_id': cartera_id,
                'metodo_id': id_metodo_pago
            })
            
            conn.commit()
            
            return jsonify({
                'message': 'Recarga exitosa',
                'saldo_anterior': saldo_actual,
                'saldo_nuevo': nuevo_saldo,
                'monto_recargado': monto
            }), 200
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al recargar cartera: {str(e)}'}), 500

# Obtener métodos de pago del usuario
@app.route('/api/user/payment-methods', methods=['GET'])
def get_user_payment_methods():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    mp.ID as metodo_id,
                    t.ID as tarjeta_id,
                    t.PROPIETARIO,
                    t.NUMERO_TARJETA,
                    t.TIPO_TARJETA,
                    t.FECHA_EXPIRACION
                FROM METODO_PAGO mp
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE t.id_usuario = :user_id
                ORDER BY mp.ID DESC
            """, {'user_id': user_id})
            
            metodos = []
            for row in cursor.fetchall():
                metodos.append({
                    'id': row[0],
                    'tarjeta_id': row[1],
                    'propietario': row[2],
                    'numero_tarjeta': f"****{row[3][-4:]}" if row[3] else "",
                    'tipo_tarjeta': 'Visa' if row[4] == 'V' else 'MasterCard' if row[4] == 'M' else 'Otro',
                    'fecha_expiracion': row[5].strftime('%m/%y') if row[5] else ""
                })
            
            return jsonify({'metodos_pago': metodos}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener métodos de pago: {str(e)}'}), 500

# Agregar método de pago (tarjeta)
@app.route('/api/user/payment-methods', methods=['POST'])
def add_payment_method():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        data = request.json
        
        required_fields = ['propietario', 'numero_tarjeta', 'tipo_tarjeta', 'ccv', 'fecha_expiracion']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        # Validar número de tarjeta (debe ser 16 dígitos)
        numero_tarjeta = data['numero_tarjeta'].replace(' ', '')
        if not numero_tarjeta.isdigit() or len(numero_tarjeta) != 16:
            return jsonify({'error': 'Número de tarjeta inválido (16 dígitos)'}), 400
        
        # Validar CVV (3 dígitos)
        ccv = str(data['ccv'])
        if not ccv.isdigit() or len(ccv) != 3:
            return jsonify({'error': 'CVV inválido (3 dígitos)'}), 400
        
        # Validar tipo de tarjeta
        tipo_tarjeta = data['tipo_tarjeta'].upper()
        if tipo_tarjeta not in ['V', 'M']:  # V = Visa, M = MasterCard
            return jsonify({'error': 'Tipo de tarjeta inválido (V o M)'}), 400
        
        # Validar fecha de expiración
        try:
            from datetime import datetime
            fecha_exp = datetime.strptime(data['fecha_expiracion'], '%m/%y')
            fecha_exp_db = fecha_exp.strftime('%Y-%m-%d')
        except ValueError:
            return jsonify({'error': 'Fecha de expiración inválida (MM/YY)'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar si la tarjeta ya existe
            cursor.execute("""
                SELECT ID FROM TARJETAS 
                WHERE NUMERO_TARJETA = :numero AND id_usuario = :user_id
            """, {'numero': numero_tarjeta, 'user_id': user_id})
            
            if cursor.fetchone():
                return jsonify({'error': 'Esta tarjeta ya está registrada'}), 400
            
            # Insertar nueva tarjeta
            cursor.execute("""
                INSERT INTO TARJETAS (ID, PROPIETARIO, NUMERO_TARJETA, TIPO_TARJETA, CCV, FECHA_EXPIRACION, id_usuario)
                VALUES (tarjetas_seq.NEXTVAL, :propietario, :numero, :tipo, :ccv, TO_DATE(:fecha, 'YYYY-MM-DD'), :user_id)
            """, {
                'propietario': data['propietario'],
                'numero': numero_tarjeta,
                'tipo': tipo_tarjeta,
                'ccv': int(ccv),
                'fecha': fecha_exp_db,
                'user_id': user_id
            })
            
            # Obtener el ID de la tarjeta recién creada
            cursor.execute("SELECT tarjetas_seq.CURRVAL FROM dual")
            tarjeta_id = cursor.fetchone()[0]
            
            # Crear método de pago asociado
            cursor.execute("""
                INSERT INTO METODO_PAGO (ID, id_tarjeta)
                VALUES (metodo_pago_seq.NEXTVAL, :tarjeta_id)
            """, {'tarjeta_id': tarjeta_id})
            
            conn.commit()
            
            return jsonify({'message': 'Método de pago agregado exitosamente'}), 201
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al agregar método de pago: {str(e)}'}), 500

# Eliminar método de pago
@app.route('/api/user/payment-methods/<int:metodo_id>', methods=['DELETE'])
def delete_payment_method(metodo_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el método de pago pertenezca al usuario
            cursor.execute("""
                SELECT mp.ID, mp.id_tarjeta
                FROM METODO_PAGO mp
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE mp.ID = :metodo_id AND t.id_usuario = :user_id
            """, {'metodo_id': metodo_id, 'user_id': user_id})
            
            metodo = cursor.fetchone()
            if not metodo:
                return jsonify({'error': 'Método de pago no encontrado'}), 404
            
            tarjeta_id = metodo[1]
            
            # Eliminar método de pago
            cursor.execute("DELETE FROM METODO_PAGO WHERE ID = :metodo_id", {'metodo_id': metodo_id})
            
            # Eliminar tarjeta asociada
            cursor.execute("DELETE FROM TARJETAS WHERE ID = :tarjeta_id", {'tarjeta_id': tarjeta_id})
            
            conn.commit()
            
            return jsonify({'message': 'Método de pago eliminado exitosamente'}), 200
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al eliminar método de pago: {str(e)}'}), 500

# Obtener historial de recargas
@app.route('/api/user/wallet/recharge-history', methods=['GET'])
def get_recharge_history():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    hr.ID,
                    hr.FECHA,
                    hr.MONTO,
                    t.PROPIETARIO,
                    t.NUMERO_TARJETA
                FROM HISTORIAL_RECARGAS hr
                JOIN CARTERA c ON hr.id_cartera = c.ID
                JOIN METODO_PAGO mp ON hr.id_metodo_pago = mp.ID
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE c.id_usuario = :user_id
                ORDER BY hr.FECHA DESC
            """, {'user_id': user_id})
            
            historial = []
            for row in cursor.fetchall():
                historial.append({
                    'id': row[0],
                    'fecha': row[1].strftime('%Y-%m-%d %H:%M:%S') if row[1] else "",
                    'monto': float(row[2]),
                    'tarjeta_propietario': row[3],
                    'tarjeta_numero': f"****{row[4][-4:]}" if row[4] else ""
                })
            
            return jsonify({'historial': historial}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener historial de recargas: {str(e)}'}), 500

# Obtener opciones de pago del usuario (cartera + métodos de pago)
@app.route('/api/user/payment-options', methods=['GET'])
def get_payment_options():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            opciones = []
            
            # Obtener cartera del usuario
            cursor.execute("""
                SELECT c.ID, c.MONTO 
                FROM CARTERA c
                WHERE c.id_usuario = :user_id
            """, {'user_id': user_id})
            
            cartera = cursor.fetchone()
            if cartera:
                opciones.append({
                    'tipo': 'cartera',
                    'id': f"cartera_{cartera[0]}",
                    'nombre': 'Cartera Digital',
                    'descripcion': f'Saldo disponible: ${float(cartera[1]):.2f}',
                    'saldo': float(cartera[1])
                })
            
            # Obtener métodos de pago del usuario
            cursor.execute("""
                SELECT 
                    mp.ID,
                    t.PROPIETARIO,
                    t.NUMERO_TARJETA,
                    t.TIPO_TARJETA
                FROM METODO_PAGO mp
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE t.id_usuario = :user_id
            """, {'user_id': user_id})
            
            for row in cursor.fetchall():
                tipo_tarjeta = 'Visa' if row[3] == 'V' else 'MasterCard' if row[3] == 'M' else 'Otra'
                opciones.append({
                    'tipo': 'tarjeta',
                    'id': f"metodo_{row[0]}",
                    'nombre': f'{tipo_tarjeta} - {row[1]}',
                    'descripcion': f'****{row[2][-4:]}',
                    'metodo_pago_id': row[0]
                })
            
            return jsonify({'opciones_pago': opciones}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener opciones de pago: {str(e)}'}), 500

'''
Endpoints Usuario - Exploración y Suscripción de Servicios
'''

# Obtener servicios disponibles para suscripción (catálogo público)
@app.route('/api/services/catalog', methods=['GET'])
def get_services_catalog():
    try:
        # Parámetros de búsqueda y filtros
        search = request.args.get('search', '').strip()
        categoria_id = request.args.get('categoria')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query base para obtener servicios activos con información completa
            base_query = """
                SELECT 
                    s.id as servicio_id,
                    s.precio_suscripcion,
                    s.creation_date,
                    ts.id as tipo_servicio_id,
                    ts.nombre as tipo_servicio_nombre,
                    ts.descripccion as tipo_servicio_descripcion,
                    cs.id as categoria_id,
                    cs.nombre as categoria_nombre,
                    tiempo.id as tiempo_id,
                    tiempo.nombre as tiempo_nombre
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON s.id_tiempo_servicio = tiempo.id
                WHERE s.habilitado = 1
            """
            
            # Agregar filtros dinámicamente
            params = {}
            
            if search:
                base_query += " AND UPPER(ts.nombre) LIKE UPPER(:search)"
                params['search'] = f"%{search}%"
            
            if categoria_id:
                base_query += " AND cs.id = :categoria_id"
                params['categoria_id'] = int(categoria_id)
            
            base_query += " ORDER BY s.creation_date DESC, ts.nombre ASC"
            
            cursor.execute(base_query, params)
            
            services = []
            for row in cursor.fetchall():
                services.append({
                    'id': row[0],
                    'precio': float(row[1]),
                    'fecha_creacion': row[2].strftime('%Y-%m-%d') if row[2] else None,
                    'tipo_servicio': {
                        'id': row[3],
                        'nombre': row[4],
                        'descripcion': row[5]
                    },
                    'categoria': {
                        'id': row[6],
                        'nombre': row[7]
                    },
                    'tiempo': {
                        'id': row[8],
                        'nombre': row[9]
                    }
                })
            
            return jsonify({
                'servicios': services,
                'total': len(services),
                'filtros_aplicados': {
                    'busqueda': search,
                    'categoria': categoria_id
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener catálogo de servicios: {str(e)}'}), 500

# Obtener categorías disponibles
@app.route('/api/services/categories', methods=['GET'])
def get_service_categories():
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    cs.id,
                    cs.nombre,
                    COUNT(s.id) as total_servicios
                FROM CATEGORIA_SERVICIO cs
                LEFT JOIN TIPO_SERVICIO ts ON cs.id = ts.id_categioria_servicio
                LEFT JOIN SERVICIO s ON ts.id = s.id_tipo_servicio AND s.habilitado = 1
                GROUP BY cs.id, cs.nombre
                ORDER BY cs.nombre ASC
            """)
            
            categorias = []
            for row in cursor.fetchall():
                categorias.append({
                    'id': row[0],
                    'nombre': row[1],
                    'total_servicios': row[2]
                })
            
            return jsonify({'categorias': categorias}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener categorías: {str(e)}'}), 500

# Obtener detalles de un servicio específico
@app.route('/api/services/<int:service_id>', methods=['GET'])
def get_service_details(service_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id,
                    s.precio_suscripcion,
                    s.creation_date,
                    ts.nombre as tipo_servicio_nombre,
                    ts.descripccion as tipo_servicio_descripcion,
                    cs.nombre as categoria_nombre,
                    tiempo.nombre as tiempo_nombre,
                    s.habilitado
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON s.id_tiempo_servicio = tiempo.id
                WHERE s.id = :service_id
            """, {'service_id': service_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Servicio no encontrado'}), 404
            
            if not row[7]:  # habilitado
                return jsonify({'error': 'Servicio no disponible'}), 404
            
            service_data = {
                'id': row[0],
                'precio': float(row[1]),
                'fecha_creacion': row[2].strftime('%Y-%m-%d') if row[2] else None,
                'nombre': row[3],
                'descripcion': row[4],
                'categoria': row[5],
                'tiempo': row[6],
                'disponible': bool(row[7])
            }
            
            return jsonify({'servicio': service_data}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener detalles del servicio: {str(e)}'}), 500

# Suscribirse a un servicio
@app.route('/api/user/subscriptions', methods=['POST'])
def subscribe_to_service():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        data = request.json
        
        required_fields = ['servicio_id', 'metodo_pago_tipo']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo {field} es requerido'}), 400
        
        servicio_id = int(data['servicio_id'])
        metodo_pago_tipo = data['metodo_pago_tipo']  # 'cartera' o 'metodo_pago'
        metodo_pago_id = data.get('metodo_pago_id')  # ID del método de pago si no es cartera
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el servicio existe y está disponible
            cursor.execute("""
                SELECT s.precio_suscripcion, ts.nombre, tiempo.nombre
                FROM SERVICIO s
                JOIN TIPO_SERVICIO ts ON s.id_tipo_servicio = ts.id
                JOIN TIEMPO_SERVICIO tiempo ON s.id_tiempo_servicio = tiempo.id
                WHERE s.id = :servicio_id AND s.habilitado = 1
            """, {'servicio_id': servicio_id})
            
            servicio = cursor.fetchone()
            if not servicio:
                return jsonify({'error': 'Servicio no disponible'}), 404
            
            precio_servicio = float(servicio[0])
            nombre_servicio = servicio[1]
            tiempo_servicio = servicio[2]
            
            # Verificar que el usuario no tenga ya una suscripción activa a este servicio
            cursor.execute("""
                SELECT COUNT(*) 
                FROM SUSCRIPCION s
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE s.id_usuario = :user_id 
                AND s.id_servicio = :servicio_id 
                AND es.nombre = 'ACTIVA'
            """, {'user_id': user_id, 'servicio_id': servicio_id})
            
            if cursor.fetchone()[0] > 0:
                return jsonify({'error': 'Ya tienes una suscripción activa a este servicio'}), 400
            
            # Calcular fechas
            fecha_inicio = datetime.now().date()
            
            # Calcular fecha de vencimiento según el tiempo del servicio
            if 'MES' in tiempo_servicio.upper():
                meses = int(tiempo_servicio.split()[0]) if tiempo_servicio.split()[0].isdigit() else 1
                fecha_vencimiento = fecha_inicio + timedelta(days=30 * meses)
            elif 'AÑO' in tiempo_servicio.upper():
                años = int(tiempo_servicio.split()[0]) if tiempo_servicio.split()[0].isdigit() else 1
                fecha_vencimiento = fecha_inicio + timedelta(days=365 * años)
            else:
                fecha_vencimiento = fecha_inicio + timedelta(days=30)  # Default: 1 mes
            
            # Procesar el pago
            opcion_pago_id = None
            
            if metodo_pago_tipo == 'cartera':
                # Verificar saldo en cartera
                cursor.execute("""
                    SELECT ID, MONTO 
                    FROM CARTERA 
                    WHERE id_usuario = :user_id
                """, {'user_id': user_id})
                
                cartera = cursor.fetchone()
                if not cartera:
                    return jsonify({'error': 'No tienes cartera digital configurada'}), 400
                
                saldo_actual = float(cartera[1])
                if saldo_actual < precio_servicio:
                    return jsonify({'error': f'Saldo insuficiente. Tienes ${saldo_actual:.2f}, necesitas ${precio_servicio:.2f}'}), 400
                
                # Descontar de la cartera
                nuevo_saldo = saldo_actual - precio_servicio
                cursor.execute("""
                    UPDATE CARTERA 
                    SET MONTO = :nuevo_saldo 
                    WHERE ID = :cartera_id
                """, {'nuevo_saldo': nuevo_saldo, 'cartera_id': cartera[0]})
                
                # Crear opción de pago para cartera
                cursor.execute("""
                    INSERT INTO OPCIONES_PAGO (ID, NOMBRE, id_cartera, id_metodo_pago)
                    VALUES (opciones_pago_seq.NEXTVAL, 'CARTERA', :cartera_id, NULL)
                """, {'cartera_id': cartera[0]})
                
                cursor.execute("SELECT opciones_pago_seq.CURRVAL FROM dual")
                opcion_pago_id = cursor.fetchone()[0]
                
            elif metodo_pago_tipo == 'metodo_pago':
                if not metodo_pago_id:
                    return jsonify({'error': 'ID del método de pago es requerido'}), 400
                
                # Verificar que el método de pago pertenezca al usuario
                cursor.execute("""
                    SELECT mp.ID 
                    FROM METODO_PAGO mp
                    JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                    WHERE mp.ID = :metodo_id AND t.id_usuario = :user_id
                """, {'metodo_id': metodo_pago_id, 'user_id': user_id})
                
                if not cursor.fetchone():
                    return jsonify({'error': 'Método de pago no válido'}), 400
                
                # Crear opción de pago para tarjeta
                cursor.execute("""
                    INSERT INTO OPCIONES_PAGO (ID, NOMBRE, id_cartera, id_metodo_pago)
                    VALUES (opciones_pago_seq.NEXTVAL, 'TARJETA', NULL, :metodo_id)
                """, {'metodo_id': metodo_pago_id})
                
                cursor.execute("SELECT opciones_pago_seq.CURRVAL FROM dual")
                opcion_pago_id = cursor.fetchone()[0]
                
            else:
                return jsonify({'error': 'Tipo de método de pago no válido'}), 400
            
            # Obtener ID del estado "ACTIVA"
            cursor.execute("SELECT id FROM ESTADO_SUSCRIPCION WHERE nombre = 'ACTIVA'")
            estado_activa = cursor.fetchone()
            if not estado_activa:
                return jsonify({'error': 'Error en configuración del sistema'}), 500
            
            # Crear la suscripción
            cursor.execute("""
                INSERT INTO SUSCRIPCION (id, fecha_inicio, fecha_venc, id_usuario, id_servicio, id_estado_suscripcion, id_opciones_pago)
                VALUES (suscripcion_seq.NEXTVAL, :fecha_inicio, :fecha_venc, :user_id, :servicio_id, :estado_id, :opcion_pago_id)
            """, {
                'fecha_inicio': fecha_inicio,
                'fecha_venc': fecha_vencimiento,
                'user_id': user_id,
                'servicio_id': servicio_id,
                'estado_id': estado_activa[0],
                'opcion_pago_id': opcion_pago_id
            })
            
            # Registrar en historial de transacciones
            cursor.execute("""
                INSERT INTO HISTORIAL_TRANSACCION (ID, FECHA, MONTO, id_opciones_pago)
                VALUES (historial_transaccion_seq.NEXTVAL, :fecha, :monto, :opcion_pago_id)
            """, {
                'fecha': fecha_inicio,
                'monto': precio_servicio,
                'opcion_pago_id': opcion_pago_id
            })
            
            # Obtener ID de la suscripción creada
            cursor.execute("SELECT suscripcion_seq.CURRVAL FROM dual")
            suscripcion_id = cursor.fetchone()[0]
            
            # Registrar en historial de suscripciones
            cursor.execute("""
                INSERT INTO HISTORIAL_SUSCRIPCION (ID, FECHA, MONTO, id_suscripcion, id_opciones_pago)
                VALUES (historial_suscripcion_seq.NEXTVAL, :fecha, :monto, :suscripcion_id, :opcion_pago_id)
            """, {
                'fecha': fecha_inicio,
                'monto': precio_servicio,
                'suscripcion_id': suscripcion_id,
                'opcion_pago_id': opcion_pago_id
            })
            
            conn.commit()
            
            return jsonify({
                'message': f'Suscripción a {nombre_servicio} creada exitosamente',
                'suscripcion': {
                    'id': suscripcion_id,
                    'servicio': nombre_servicio,
                    'precio': precio_servicio,
                    'fecha_inicio': fecha_inicio.strftime('%Y-%m-%d'),
                    'fecha_vencimiento': fecha_vencimiento.strftime('%Y-%m-%d'),
                    'tiempo_duracion': tiempo_servicio,
                    'metodo_pago': metodo_pago_tipo
                }
            }), 201
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al crear suscripción: {str(e)}'}), 500

# Obtener suscripciones del usuario
@app.route('/api/user/subscriptions', methods=['GET'])
def get_user_subscriptions():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id as suscripcion_id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    es.nombre as estado,
                    serv.precio_suscripcion,
                    ts.nombre as servicio_nombre,
                    ts.descripccion as servicio_descripcion,
                    cs.nombre as categoria,
                    tiempo.nombre as tiempo,
                    op.nombre as metodo_pago,
                    s.id_opciones_pago
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON serv.id_tiempo_servicio = tiempo.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN OPCIONES_PAGO op ON s.id_opciones_pago = op.id
                WHERE s.id_usuario = :user_id
                ORDER BY s.fecha_inicio DESC
            """, {'user_id': user_id})
            
            suscripciones = []
            for row in cursor.fetchall():
                suscripciones.append({
                    'id': row[0],
                    'fecha_inicio': row[1].strftime('%Y-%m-%d') if row[1] else None,
                    'fecha_vencimiento': row[2].strftime('%Y-%m-%d') if row[2] else None,
                    'estado': row[3],
                    'precio': float(row[4]),
                    'servicio': {
                        'nombre': row[5],
                        'descripcion': row[6],
                        'categoria': row[7],
                        'tiempo': row[8]
                    },
                    'metodo_pago': row[9],
                    'opcion_pago_id': row[10]
                })
            
            return jsonify({
                'suscripciones': suscripciones,
                'total': len(suscripciones)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener suscripciones: {str(e)}'}), 500

# Obtener opciones de pago para suscripción
@app.route('/api/user/subscription-payment-options', methods=['GET'])
def get_subscription_payment_options():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            opciones = []
            
            # Obtener cartera del usuario
            cursor.execute("""
                SELECT c.ID, c.MONTO 
                FROM CARTERA c
                WHERE c.id_usuario = :user_id
            """, {'user_id': user_id})
            
            cartera = cursor.fetchone()
            if cartera:
                opciones.append({
                    'tipo': 'cartera',
                    'id': f"cartera_{cartera[0]}",
                    'nombre': 'Cartera Digital',
                    'descripcion': f'Saldo disponible: ${float(cartera[1]):.2f}',
                    'saldo': float(cartera[1]),
                    'disponible': True
                })
            
            # Obtener métodos de pago del usuario
            cursor.execute("""
                SELECT 
                    mp.ID,
                    t.PROPIETARIO,
                    t.NUMERO_TARJETA,
                    t.TIPO_TARJETA,
                    t.FECHA_EXPIRACION
                FROM METODO_PAGO mp
                JOIN TARJETAS t ON mp.id_tarjeta = t.ID
                WHERE t.id_usuario = :user_id
                ORDER BY mp.ID DESC
            """, {'user_id': user_id})
            
            for row in cursor.fetchall():
                tipo_tarjeta = 'Visa' if row[3] == 'V' else 'MasterCard' if row[3] == 'M' else 'Otra'
                vencimiento = row[4].strftime('%m/%y') if row[4] else ''
                
                opciones.append({
                    'tipo': 'metodo_pago',
                    'id': f"metodo_{row[0]}",
                    'metodo_pago_id': row[0],
                    'nombre': f'{tipo_tarjeta} - {row[1]}',
                    'descripcion': f'****{row[2][-4:]} - Vence {vencimiento}',
                    'disponible': True
                })
            
            return jsonify({'opciones_pago': opciones}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener opciones de pago: {str(e)}'}), 500

'''
Endpoints Usuario - Gestión de Suscripciones
'''

# Obtener historial completo de suscripciones del usuario
@app.route('/api/user/subscriptions/history', methods=['GET'])
def get_user_subscription_history():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        # Parámetros de filtrado opcionales
        estado_filter = request.args.get('estado')
        categoria_filter = request.args.get('categoria')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query base para obtener historial completo
            base_query = """
                SELECT 
                    s.id as suscripcion_id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    es.nombre as estado,
                    es.id as estado_id,
                    serv.precio_suscripcion,
                    ts.nombre as servicio_nombre,
                    ts.descripccion as servicio_descripcion,
                    cs.nombre as categoria,
                    cs.id as categoria_id,
                    tiempo.nombre as tiempo,
                    op.nombre as metodo_pago,
                    s.id_opciones_pago,
                    hs.fecha as fecha_ultima_transaccion,
                    hs.monto as monto_ultima_transaccion,
                    CASE 
                        WHEN es.nombre = 'ACTIVA' AND s.fecha_venc < SYSDATE THEN 'VENCIDA'
                        ELSE es.nombre 
                    END as estado_real
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON serv.id_tiempo_servicio = tiempo.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN OPCIONES_PAGO op ON s.id_opciones_pago = op.id
                LEFT JOIN HISTORIAL_SUSCRIPCION hs ON s.id = hs.id_suscripcion
                WHERE s.id_usuario = :user_id
            """
            
            # Agregar filtros dinámicamente
            params = {'user_id': user_id}
            
            if estado_filter:
                base_query += " AND es.nombre = :estado_filter"
                params['estado_filter'] = estado_filter.upper()
            
            if categoria_filter:
                base_query += " AND cs.id = :categoria_filter"
                params['categoria_filter'] = int(categoria_filter)
            
            base_query += " ORDER BY s.fecha_inicio DESC, hs.fecha DESC"
            
            cursor.execute(base_query, params)
            
            suscripciones = []
            for row in cursor.fetchall():
                # Calcular días restantes si está activa
                dias_restantes = None
                if row[15] == 'ACTIVA' and row[2]:  # estado_real y fecha_venc
                    fecha_venc = row[2]
                    hoy = datetime.now().date()
                    if isinstance(fecha_venc, datetime):
                        fecha_venc = fecha_venc.date()
                    dias_restantes = (fecha_venc - hoy).days if fecha_venc > hoy else 0
                
                # Determinar si se puede cancelar
                puede_cancelar = row[15] == 'ACTIVA' and (dias_restantes is None or dias_restantes > 0)
                
                suscripciones.append({
                    'id': row[0],
                    'fecha_inicio': row[1].strftime('%Y-%m-%d') if row[1] else None,
                    'fecha_vencimiento': row[2].strftime('%Y-%m-%d') if row[2] else None,
                    'estado': row[15],  # Usar estado_real
                    'estado_id': row[4],
                    'precio': float(row[5]),
                    'servicio': {
                        'nombre': row[6],
                        'descripcion': row[7],
                        'categoria': row[8],
                        'categoria_id': row[9],
                        'tiempo': row[10]
                    },
                    'metodo_pago': row[11],
                    'opcion_pago_id': row[12],
                    'fecha_ultima_transaccion': row[13].strftime('%Y-%m-%d %H:%M:%S') if row[13] else None,
                    'monto_ultima_transaccion': float(row[14]) if row[14] else None,
                    'dias_restantes': dias_restantes,
                    'puede_cancelar': puede_cancelar,
                    'estado_visual': {
                        'ACTIVA': 'Activa',
                        'CANCELADA': 'Cancelada',
                        'VENCIDA': 'Vencida',
                        'INACTIVA': 'Inactiva'
                    }.get(row[15], row[15])
                })
            
            # Obtener resumen de estadísticas
            cursor.execute("""
                SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN es.nombre = 'ACTIVA' THEN 1 END) as activas,
                    COUNT(CASE WHEN es.nombre = 'CANCELADA' THEN 1 END) as canceladas,
                    COUNT(CASE WHEN es.nombre = 'VENCIDA' THEN 1 END) as vencidas,
                    SUM(CASE WHEN es.nombre = 'ACTIVA' THEN serv.precio_suscripcion ELSE 0 END) as gasto_mensual_activo
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE s.id_usuario = :user_id
            """, {'user_id': user_id})
            
            stats_row = cursor.fetchone()
            estadisticas = {
                'total_suscripciones': stats_row[0] if stats_row[0] else 0,
                'activas': stats_row[1] if stats_row[1] else 0,
                'canceladas': stats_row[2] if stats_row[2] else 0,
                'vencidas': stats_row[3] if stats_row[3] else 0,
                'gasto_mensual_estimado': float(stats_row[4]) if stats_row[4] else 0.0
            }
            
            return jsonify({
                'suscripciones': suscripciones,
                'estadisticas': estadisticas,
                'total': len(suscripciones),
                'filtros_aplicados': {
                    'estado': estado_filter,
                    'categoria': categoria_filter
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener historial de suscripciones: {str(e)}'}), 500

# Obtener suscripciones activas del usuario
@app.route('/api/user/subscriptions/active', methods=['GET'])
def get_user_active_subscriptions():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    s.id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    serv.precio_suscripcion,
                    ts.nombre as servicio_nombre,
                    ts.descripccion as servicio_descripcion,
                    cs.nombre as categoria,
                    tiempo.nombre as tiempo,
                    op.nombre as metodo_pago
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON serv.id_tiempo_servicio = tiempo.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN OPCIONES_PAGO op ON s.id_opciones_pago = op.id
                WHERE s.id_usuario = :user_id 
                AND es.nombre = 'ACTIVA'
                AND s.fecha_venc >= SYSDATE
                ORDER BY s.fecha_venc ASC
            """, {'user_id': user_id})
            
            suscripciones_activas = []
            for row in cursor.fetchall():
                fecha_venc = row[2]
                hoy = datetime.now().date()
                if isinstance(fecha_venc, datetime):
                    fecha_venc = fecha_venc.date()
                
                dias_restantes = (fecha_venc - hoy).days if fecha_venc > hoy else 0
                
                suscripciones_activas.append({
                    'id': row[0],
                    'fecha_inicio': row[1].strftime('%Y-%m-%d') if row[1] else None,
                    'fecha_vencimiento': row[2].strftime('%Y-%m-%d') if row[2] else None,
                    'precio': float(row[3]),
                    'servicio': {
                        'nombre': row[4],
                        'descripcion': row[5],
                        'categoria': row[6],
                        'tiempo': row[7]
                    },
                    'metodo_pago': row[8],
                    'dias_restantes': dias_restantes,
                    'proximo_a_vencer': dias_restantes <= 7
                })
            
            return jsonify({
                'suscripciones_activas': suscripciones_activas,
                'total_activas': len(suscripciones_activas),
                'gasto_mensual_total': sum(sub['precio'] for sub in suscripciones_activas)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener suscripciones activas: {str(e)}'}), 500

# Cancelar suscripción activa
@app.route('/api/user/subscriptions/<int:subscription_id>/cancel', methods=['PUT'])
def cancel_user_subscription(subscription_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        data = request.json
        motivo = data.get('motivo', 'Cancelación solicitada por el usuario')
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la suscripción pertenezca al usuario y esté activa
            cursor.execute("""
                SELECT 
                    s.id,
                    s.fecha_venc,
                    es.nombre as estado,
                    ts.nombre as servicio_nombre,
                    serv.precio_suscripcion
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE s.id = :subscription_id 
                AND s.id_usuario = :user_id
            """, {'subscription_id': subscription_id, 'user_id': user_id})
            
            suscripcion = cursor.fetchone()
            if not suscripcion:
                return jsonify({'error': 'Suscripción no encontrada'}), 404
            
            estado_actual = suscripcion[2]
            servicio_nombre = suscripcion[3]
            precio = float(suscripcion[4])
            
            if estado_actual != 'ACTIVA':
                return jsonify({'error': f'No se puede cancelar una suscripción con estado: {estado_actual}'}), 400
            
            # Verificar que no esté vencida
            fecha_venc = suscripcion[1]
            hoy = datetime.now().date()
            if isinstance(fecha_venc, datetime):
                fecha_venc = fecha_venc.date()
            
            if fecha_venc <= hoy:
                return jsonify({'error': 'No se puede cancelar una suscripción vencida'}), 400
            
            # Obtener ID del estado "CANCELADA"
            cursor.execute("SELECT id FROM ESTADO_SUSCRIPCION WHERE nombre = 'CANCELADA'")
            estado_cancelada = cursor.fetchone()
            if not estado_cancelada:
                return jsonify({'error': 'Error en configuración del sistema'}), 500
            
            # Actualizar estado de la suscripción
            cursor.execute("""
                UPDATE SUSCRIPCION 
                SET id_estado_suscripcion = :estado_cancelada
                WHERE id = :subscription_id
            """, {
                'estado_cancelada': estado_cancelada[0],
                'subscription_id': subscription_id
            })
            
            # Registrar en historial de suscripción la cancelación
            cursor.execute("""
                INSERT INTO HISTORIAL_SUSCRIPCION (ID, FECHA, MONTO, id_suscripcion, id_opciones_pago)
                SELECT 
                    historial_suscripcion_seq.NEXTVAL,
                    SYSDATE,
                    0,  -- Monto 0 para cancelación
                    s.id,
                    s.id_opciones_pago
                FROM SUSCRIPCION s
                WHERE s.id = :subscription_id
            """, {'subscription_id': subscription_id})
            
            # Crear notificación de cancelación
            cursor.execute("""
                INSERT INTO NOTIFICACION (ID, TIPO, MENSAJE, FECHA, id_usuario)
                VALUES (
                    (SELECT NVL(MAX(ID), 0) + 1 FROM NOTIFICACION),
                    'CANCELACION',
                    :mensaje,
                    SYSDATE,
                    :user_id
                )
            """, {
                'mensaje': f'Has cancelado tu suscripción a {servicio_nombre}. Motivo: {motivo}',
                'user_id': user_id
            })
            
            conn.commit()
            
            return jsonify({
                'message': f'Suscripción a {servicio_nombre} cancelada exitosamente',
                'suscripcion': {
                    'id': subscription_id,
                    'servicio': servicio_nombre,
                    'precio_cancelado': precio,
                    'fecha_cancelacion': datetime.now().strftime('%Y-%m-%d'),
                    'motivo': motivo
                }
            }), 200
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al cancelar suscripción: {str(e)}'}), 500

# Obtener detalles de una suscripción específica del usuario
@app.route('/api/user/subscriptions/<int:subscription_id>', methods=['GET'])
def get_user_subscription_details(subscription_id):
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener detalles completos de la suscripción
            cursor.execute("""
                SELECT 
                    s.id,
                    s.fecha_inicio,
                    s.fecha_venc,
                    es.nombre as estado,
                    serv.precio_suscripcion,
                    ts.nombre as servicio_nombre,
                    ts.descripccion as servicio_descripcion,
                    cs.nombre as categoria,
                    tiempo.nombre as tiempo,
                    op.nombre as metodo_pago,
                    s.id_opciones_pago
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                JOIN TIEMPO_SERVICIO tiempo ON serv.id_tiempo_servicio = tiempo.id
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                JOIN OPCIONES_PAGO op ON s.id_opciones_pago = op.id
                WHERE s.id = :subscription_id 
                AND s.id_usuario = :user_id
            """, {'subscription_id': subscription_id, 'user_id': user_id})
            
            row = cursor.fetchone()
            if not row:
                return jsonify({'error': 'Suscripción no encontrada'}), 404
            
            # Calcular días restantes
            fecha_venc = row[2]
            hoy = datetime.now().date()
            if isinstance(fecha_venc, datetime):
                fecha_venc = fecha_venc.date()
            
            dias_restantes = (fecha_venc - hoy).days if fecha_venc > hoy else 0
            puede_cancelar = row[3] == 'ACTIVA' and dias_restantes > 0
            
            # Obtener historial de transacciones de esta suscripción
            cursor.execute("""
                SELECT 
                    hs.FECHA,
                    hs.MONTO,
                    ht.FECHA as fecha_transaccion
                FROM HISTORIAL_SUSCRIPCION hs
                LEFT JOIN HISTORIAL_TRANSACCION ht ON hs.id_opciones_pago = ht.id_opciones_pago
                WHERE hs.id_suscripcion = :subscription_id
                ORDER BY hs.FECHA DESC
            """, {'subscription_id': subscription_id})
            
            historial_transacciones = []
            for hist_row in cursor.fetchall():
                historial_transacciones.append({
                    'fecha': hist_row[0].strftime('%Y-%m-%d %H:%M:%S') if hist_row[0] else None,
                    'monto': float(hist_row[1]),
                    'fecha_transaccion': hist_row[2].strftime('%Y-%m-%d %H:%M:%S') if hist_row[2] else None
                })
            
            suscripcion_detalle = {
                'id': row[0],
                'fecha_inicio': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'fecha_vencimiento': row[2].strftime('%Y-%m-%d') if row[2] else None,
                'estado': row[3],
                'precio': float(row[4]),
                'servicio': {
                    'nombre': row[5],
                    'descripcion': row[6],
                    'categoria': row[7],
                    'tiempo': row[8]
                },
                'metodo_pago': row[9],
                'opcion_pago_id': row[10],
                'dias_restantes': dias_restantes,
                'puede_cancelar': puede_cancelar,
                'historial_transacciones': historial_transacciones
            }
            
            return jsonify({'suscripcion': suscripcion_detalle}), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener detalles de suscripción: {str(e)}'}), 500

# Obtener opciones de filtro para suscripciones del usuario
@app.route('/api/user/subscriptions/filter-options', methods=['GET'])
def get_user_subscription_filter_options():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener estados únicos de las suscripciones del usuario
            cursor.execute("""
                SELECT DISTINCT es.nombre, es.id
                FROM SUSCRIPCION s
                JOIN ESTADO_SUSCRIPCION es ON s.id_estado_suscripcion = es.id
                WHERE s.id_usuario = :user_id
                ORDER BY es.nombre
            """, {'user_id': user_id})
            
            estados = []
            for row in cursor.fetchall():
                estados.append({
                    'id': row[1],
                    'nombre': row[0],
                    'display': {
                        'ACTIVA': 'Activas',
                        'CANCELADA': 'Canceladas',
                        'VENCIDA': 'Vencidas',
                        'INACTIVA': 'Inactivas'
                    }.get(row[0], row[0])
                })
            
            # Obtener categorías únicas de los servicios suscritos por el usuario
            cursor.execute("""
                SELECT DISTINCT cs.nombre, cs.id
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                WHERE s.id_usuario = :user_id
                ORDER BY cs.nombre
            """, {'user_id': user_id})
            
            categorias = []
            for row in cursor.fetchall():
                categorias.append({
                    'id': row[1],
                    'nombre': row[0]
                })
            
            return jsonify({
                'estados': estados,
                'categorias': categorias
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener opciones de filtro: {str(e)}'}), 500

'''
Endpoints Usuario - Seguimiento de Gastos
'''

# Obtener estadísticas de gastos del usuario
@app.route('/api/user/expense-tracking', methods=['GET'])
def get_user_expense_tracking():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        # Parámetros opcionales
        periodo = request.args.get('periodo', 'mensual')  # 'mensual' o 'anual'
        categoria_id = request.args.get('categoria_id')
        año = request.args.get('año', datetime.now().year)
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener gastos por periodo
            if periodo == 'mensual':
                # Gastos mensuales del año especificado
                cursor.execute("""
                    SELECT 
                        TO_CHAR(s.fecha_inicio, 'MM') as mes,
                        TO_CHAR(s.fecha_inicio, 'Month') as mes_nombre,
                        SUM(serv.precio_suscripcion) as total_gastos,
                        COUNT(s.id) as total_suscripciones
                    FROM SUSCRIPCION s
                    JOIN SERVICIO serv ON s.id_servicio = serv.id
                    JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                    JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                    WHERE s.id_usuario = :user_id
                    AND EXTRACT(YEAR FROM s.fecha_inicio) = :año
                    """ + (f"AND cs.id = :categoria_id" if categoria_id else "") + """
                    GROUP BY TO_CHAR(s.fecha_inicio, 'MM'), TO_CHAR(s.fecha_inicio, 'Month')
                    ORDER BY TO_CHAR(s.fecha_inicio, 'MM')
                """, {
                    'user_id': user_id, 
                    'año': int(año),
                    **(({'categoria_id': int(categoria_id)} if categoria_id else {}))
                })
            else:
                # Gastos anuales de los últimos 5 años
                cursor.execute("""
                    SELECT 
                        EXTRACT(YEAR FROM s.fecha_inicio) as año,
                        SUM(serv.precio_suscripcion) as total_gastos,
                        COUNT(s.id) as total_suscripciones
                    FROM SUSCRIPCION s
                    JOIN SERVICIO serv ON s.id_servicio = serv.id
                    JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                    JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                    WHERE s.id_usuario = :user_id
                    AND s.fecha_inicio >= ADD_MONTHS(SYSDATE, -60)
                    """ + (f"AND cs.id = :categoria_id" if categoria_id else "") + """
                    GROUP BY EXTRACT(YEAR FROM s.fecha_inicio)
                    ORDER BY EXTRACT(YEAR FROM s.fecha_inicio)
                """, {
                    'user_id': user_id,
                    **(({'categoria_id': int(categoria_id)} if categoria_id else {}))
                })
            
            gastos_periodo = []
            for row in cursor.fetchall():
                if periodo == 'mensual':
                    gastos_periodo.append({
                        'periodo': row[1].strip(),  # mes_nombre
                        'mes_numero': int(row[0]),
                        'total_gastos': float(row[2]),
                        'total_suscripciones': row[3]
                    })
                else:
                    gastos_periodo.append({
                        'periodo': str(int(row[0])),  # año
                        'total_gastos': float(row[1]),
                        'total_suscripciones': row[2]
                    })
            
            # Obtener gastos por categoría
            cursor.execute("""
                SELECT 
                    cs.nombre as categoria,
                    cs.id as categoria_id,
                    SUM(serv.precio_suscripcion) as total_gastos,
                    COUNT(s.id) as total_suscripciones,
                    AVG(serv.precio_suscripcion) as gasto_promedio
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                WHERE s.id_usuario = :user_id
                """ + (f"AND EXTRACT(YEAR FROM s.fecha_inicio) = :año" if periodo == 'mensual' else "") + """
                GROUP BY cs.nombre, cs.id
                ORDER BY SUM(serv.precio_suscripcion) DESC
            """, {
                'user_id': user_id,
                **(({'año': int(año)} if periodo == 'mensual' else {}))
            })
            
            gastos_categoria = []
            for row in cursor.fetchall():
                gastos_categoria.append({
                    'categoria': row[0],
                    'categoria_id': row[1],
                    'total_gastos': float(row[2]),
                    'total_suscripciones': row[3],
                    'gasto_promedio': float(row[4])
                })
            
            # Obtener resumen general
            cursor.execute("""
                SELECT 
                    SUM(serv.precio_suscripcion) as total_general,
                    COUNT(s.id) as total_suscripciones_general,
                    COUNT(DISTINCT cs.id) as total_categorias,
                    AVG(serv.precio_suscripcion) as gasto_promedio_general
                FROM SUSCRIPCION s
                JOIN SERVICIO serv ON s.id_servicio = serv.id
                JOIN TIPO_SERVICIO ts ON serv.id_tipo_servicio = ts.id
                JOIN CATEGORIA_SERVICIO cs ON ts.id_categioria_servicio = cs.id
                WHERE s.id_usuario = :user_id
                """ + (f"AND EXTRACT(YEAR FROM s.fecha_inicio) = :año" if periodo == 'mensual' else ""), {
                'user_id': user_id,
                **(({'año': int(año)} if periodo == 'mensual' else {}))
            })
            
            resumen_row = cursor.fetchone()
            resumen = {
                'total_gastado': float(resumen_row[0]) if resumen_row[0] else 0,
                'total_suscripciones': resumen_row[1] if resumen_row[1] else 0,
                'total_categorias': resumen_row[2] if resumen_row[2] else 0,
                'gasto_promedio': float(resumen_row[3]) if resumen_row[3] else 0
            }
            
            return jsonify({
                'gastos_por_periodo': gastos_periodo,
                'gastos_por_categoria': gastos_categoria,
                'resumen': resumen,
                'configuracion': {
                    'periodo': periodo,
                    'año': int(año),
                    'categoria_filtrada': categoria_id
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener estadísticas de gastos: {str(e)}'}), 500

# Obtener categorías disponibles para filtros
@app.route('/api/user/expense-categories', methods=['GET'])
def get_user_expense_categories():
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Token de autorización requerido'}), 401
        
        token = auth_header.replace('Bearer ', '')
        payload = verify_token(token)
        if not payload:
            return jsonify({'error': 'Token inválido'}), 401
        
        user_id = payload['user_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Obtener solo las categorías que el usuario ha usado
            cursor.execute("""
                SELECT DISTINCT 
                    cs.id,
                    cs.nombre,
                    COUNT(s.id) as total_suscripciones,
                    SUM(serv.precio_suscripcion) as total_gastado
                FROM CATEGORIA_SERVICIO cs
                JOIN TIPO_SERVICIO ts ON cs.id = ts.id_categioria_servicio
                JOIN SERVICIO serv ON ts.id = serv.id_tipo_servicio
                JOIN SUSCRIPCION s ON serv.id = s.id_servicio
                WHERE s.id_usuario = :user_id
                GROUP BY cs.id, cs.nombre
                ORDER BY cs.nombre
            """, {'user_id': user_id})
            
            categorias = []
            for row in cursor.fetchall():
                categorias.append({
                    'id': row[0],
                    'nombre': row[1],
                    'total_suscripciones': row[2],
                    'total_gastado': float(row[3])
                })
            
            # Obtener años disponibles para el filtro
            cursor.execute("""
                SELECT DISTINCT EXTRACT(YEAR FROM fecha_inicio) as año
                FROM SUSCRIPCION
                WHERE id_usuario = :user_id
                ORDER BY año DESC
            """, {'user_id': user_id})
            
            años = [int(row[0]) for row in cursor.fetchall()]
            
            return jsonify({
                'categorias': categorias,
                'años_disponibles': años
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error al obtener categorías: {str(e)}'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)