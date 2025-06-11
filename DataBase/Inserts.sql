--LOS INSERT QUE SE ENCUENTRAN A CONTINUACION SON BASE PARA LA CREACION DE DATOS
--PAIS
INSERT INTO PAIS (id, nombre) VALUES (1, 'EEUU');
INSERT INTO PAIS (id, nombre) VALUES (2, 'México');
INSERT INTO PAIS (id, nombre) VALUES (3, 'Guatemala');
INSERT INTO PAIS (id, nombre) VALUES (4, 'El Salvador');
INSERT INTO PAIS (id, nombre) VALUES (5, 'Espania');
--EXTENSION
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (1, '+1', 1);
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (2, '+52', 2);
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (3, '+502', 3);
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (4, '+503', 4);
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (5, '+34', 5);
--TIEMPO_SERVICIO
INSERT INTO TIEMPO_SERVICIO (id, nombre) VALUES (1, '1 MES');
INSERT INTO TIEMPO_SERVICIO (id, nombre) VALUES (2, '3 MESES');
INSERT INTO TIEMPO_SERVICIO (id, nombre) VALUES (3, '6 MESES');
INSERT INTO TIEMPO_SERVICIO (id, nombre) VALUES (4, '1 AÑO');
--CATEGORIA_SERVICIO
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (1, 'MÚSICA');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (2, 'PELÍCULAS Y SERIES');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (3, 'VIDEOJUEGOS');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (4, 'APRENDIZAJE');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (5, 'PRODUCTIVIDAD');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (6, 'DESARROLLO');
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (7, 'SEGURIDAD');
--ESTADO SUSCRIPCION
INSERT INTO ESTADO_SUSCRIPCION (id, nombre) VALUES (1, 'ACTIVA');
INSERT INTO ESTADO_SUSCRIPCION (id, nombre) VALUES (2, 'INACTIVA');
INSERT INTO ESTADO_SUSCRIPCION (id, nombre) VALUES (3, 'CANCELADA');
--TIPO_SERVICIO
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'SPOTIFY', 'Servicio de música en streaming',1);
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'NETFLIX', 'Servicio de streaming de películas y series',2);
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'GAMEPASS', 'Servicio de suscripción de videojuegos',3);
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'DISNEY+', 'Servicio de streaming de contenido de Disney',2);
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'HBO MAX', 'Servicio de streaming de contenido de HBO',2);
--SERVICIO
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 9.99, 1, 1);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 15.99, 2, 1);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 19.99, 3, 1);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 29.99, 4, 1);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 12.99, 1, 2);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 19.99, 2, 2);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 24.99, 3, 2);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 39.99, 4, 2);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 14.99, 1, 3);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 24.99, 2, 3);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 29.99, 3, 3);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 49.99, 4, 3);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 8.99, 1, 4);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 14.99, 2, 4);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 19.99, 3, 4);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 29.99, 3, 4);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 15.99, 1, 5);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 24.99, 2, 5);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 29.99, 3, 5);
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 49.99, 4, 5);
COMMIT;
--TELEFONO
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 1234567890, 1);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 9876543210, 2);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 1234567890, 3);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 9876543210, 4);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 1234567890, 5);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 9876543210, 1);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 1234567890, 2);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 9876543210, 3);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 1234567890, 4);
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 9876543210, 5);

--LOS INSERTS QUE SE ENCUENTRAN A CONTINUACION SON DATOS QUEMADOS PARA TENER DATOS REGISTRADO EN LA BASE DE DATOS
--INFO_USUARIO
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario1@mail.com', 'user1', 'pass123hash', 1, 1, 1);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario2@mail.com', 'user2', 'pass456hash', 1, 2, 2);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario3@mail.com', 'user3', 'pass789hash', 1, 3, 3);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario4@mail.com', 'user4', 'passabchash', 0, 4, 4);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario5@mail.com', 'user5', 'passdefhash', 1, 5, 5);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario6@mail.com', 'user6', 'pass123hash', 1, 6, 1);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario7@mail.com', 'user7', 'pass456hash', 0, 7, 2);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario8@mail.com', 'user8', 'pass789hash', 1, 8, 3);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario9@mail.com', 'user9', 'passabchash', 1, 9, 4);
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'usuario10@mail.com', 'user10', 'passdefhash', 0, 10, 5);

--USUARIOS
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Juan', 'Pérez', 1, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Ana', 'Gómez', 2, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Luis', 'Martínez', 3, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'María', 'López', 4, 0);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Carlos', 'Hernández', 5, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Laura', 'Ramírez', 6, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Pedro', 'Torres', 7, 0);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Sofía', 'Vásquez', 8, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Diego', 'Reyes', 9, 1);
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo) VALUES (usuario_seq.NEXTVAL, 'Valeria', 'Cruz', 10, 0);

COMMIT;