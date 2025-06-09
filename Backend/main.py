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
    update_date = db.Column(db.DateTime, default=func.sysdate(), onupdate=func.sysdate())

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

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)