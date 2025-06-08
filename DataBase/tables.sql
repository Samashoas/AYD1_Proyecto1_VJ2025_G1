--Tablas utilizadas para la base de datos de usuarios
CREATE TABLE PAIS(
    id NUMBER PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE EXTENSION(
    id NUMBER PRIMARY KEY,
    codigo VARCHAR(6) NOT NULL,
    id_pais NUMBER NOT NULL REFERENCES PAIS(id)
);

CREATE TABLE TELEFONO(
    id Number PRIMARY KEY,
    numero NUMBER(10) NOT NULL,
    id_extension NUMBER NOT NULL REFERENCES EXTENSION(id)
);
CREATE SEQUENCE telefono_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE INFO_USUARIO(
    id NUMBER PRIMARY KEY,
    correo VARCHAR(50) NOT NULL,
    nombre_usuario VARCHAR(20) NOT NULL,
    user_password VARCHAR2(100) NOT NULL,
    verificado NUMBER(1) DEFAULT 0 NOT NULL,
    id_telefono NUMBER NOT NULL REFERENCES TELEFONO(id),
    id_pais NUMBER NOT NULL REFERENCES PAIS(id)
);
CREATE SEQUENCE info_usuario_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE USUARIO(
    id NUMBER PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    id_info_usuario NUMBER NOT NULL REFERENCES INFO_USUARIO(id),
    activo NUMBER(1) NOT NULL,
    habilitado NUMBER(1) DEFAULT 1 NOT NULL,
    creation_date DATE DEFAULT SYSDATE,
    update_date DATE DEFAULT SYSDATE
);
CREATE SEQUENCE usuario_seq START WITH 1 INCREMENT BY 1;

--Tablas utilizadas para el seguimiento de suscripciones

CREATE TABLE METODO_PAGO(
    id NUMBER PRIMARY KEY,
    nombre VARCHAR(15) NOT NULL
);

CREATE TABLE TIPO_SERVICIO(
    id NUMBER PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);
--Se necesita crear una secuencia que empieze a partir del ultimo id de la tabla

CREATE TABLE SERVICIO(
    id NUMBER PRIMARY KEY,
    precio_suscripcion DECIMAL NOT NULL,
    plan VARCHAR(20) NOT NULL,
    TIPO_SERVICIO_id NUMBER NOT NULL REFERENCES TIPO_SERVICIO(id)
);
--Se necesita crear una secuencia que empieze a partir del ultimo id de la tabla

CREATE TABLE SUSCRIPCION(
    id NUMBER PRIMARY KEY,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    USUARIO_id NUMBER NOT NULL REFERENCES USUARIO(id),
    SERVICIO_id NUMBER NOT NULL REFERENCES SERVICIO(id),
    METODO_PAGO_id NUMBER NOT NULL REFERENCES METODO_PAGO(id)
);