-- PAIS
INSERT INTO PAIS (id, nombre) VALUES (6, 'Canada');

-- EXTENSION
INSERT INTO EXTENSION (id, codigo, id_pais) VALUES (6, '+1', 6);

-- TELEFONO
INSERT INTO TELEFONO (id, numero, id_extension) VALUES (telefono_seq.NEXTVAL, 5551234567, 6);

-- INFO_USUARIO
INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais) VALUES (info_usuario_seq.NEXTVAL, 'test@example.com', 'testuser', 'password123', 1, telefono_seq.CURRVAL, 6);

-- USUARIO
INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo, habilitado) VALUES (usuario_seq.NEXTVAL, 'John', 'Doe', info_usuario_seq.CURRVAL, 1, 1);

-- CATEGORIA_SERVICIO
INSERT INTO CATEGORIA_SERVICIO (id, nombre) VALUES (2, 'VIDEOJUEGOS');

-- TIEMPO_SERVICIO
INSERT INTO TIEMPO_SERVICIO (id, nombre) VALUES (5, '2 AÑOS');

-- TIPO_SERVICIO
INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio) VALUES (tipo_servicio_seq.NEXTVAL, 'Xbox Game Pass', 'Servicio de suscripción de videojuegos', 2);

-- SERVICIO
INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio) VALUES (servicio_seq.NEXTVAL, 119.99, 5, tipo_servicio_seq.CURRVAL);

-- ESTADO_SUSCRIPCION
INSERT INTO ESTADO_SUSCRIPCION (id, nombre) VALUES (1, 'ACTIVA');

-- TARJETAS
INSERT INTO TARJETAS (id, propietario, numero_tarjeta, tipo_tarjeta, ccv, fecha_expiracion, id_usuario) VALUES (tarjetas_seq.NEXTVAL, 'John Doe', '4111111111111111', 'V', 123, TO_DATE('2027-12-31', 'YYYY-MM-DD'), usuario_seq.CURRVAL);

-- METODO_PAGO
INSERT INTO METODO_PAGO (id, id_tarjeta) VALUES (metodo_pago_seq.NEXTVAL, tarjetas_seq.CURRVAL);

-- CARTERA
INSERT INTO CARTERA (id, monto, id_usuario) VALUES (cartera_seq.NEXTVAL, 500.00, usuario_seq.CURRVAL);

-- OPCIONES_PAGO
INSERT INTO OPCIONES_PAGO (id, nombre, id_cartera, id_metodo_pago) VALUES (1, 'MIXTO', cartera_seq.CURRVAL, metodo_pago_seq.CURRVAL);

-- HISTORIAL_RECARGAS
INSERT INTO HISTORIAL_RECARGAS (id, fecha, monto, id_cartera, id_metodo_pago) VALUES (historial_recargas_seq.NEXTVAL, SYSDATE, 100.00, cartera_seq.CURRVAL, metodo_pago_seq.CURRVAL);

-- HISTORIAL_TRANSACCION
INSERT INTO HISTORIAL_TRANSACCION (id, fecha, monto, id_opciones_pago) VALUES (historial_transaccion_seq.NEXTVAL, SYSDATE, 119.99, 1);

-- SUSCRIPCION
INSERT INTO SUSCRIPCION (id, fecha_inicio, fecha_venc, id_usuario, id_servicio, id_estado_suscripcion, id_opciones_pago) VALUES (suscripcion_seq.NEXTVAL, SYSDATE, ADD_MONTHS(SYSDATE, 24), usuario_seq.CURRVAL, servicio_seq.CURRVAL, 1, 1);

-- HISTORIAL_SUSCRIPCION
INSERT INTO HISTORIAL_SUSCRIPCION (id, fecha, monto, id_suscripcion, id_opciones_pago) VALUES (historial_suscripcion_seq.NEXTVAL, SYSDATE, 119.99, suscripcion_seq.CURRVAL, 1);

-- NOTIFICACION
INSERT INTO NOTIFICACION (id, tipo, mensaje, fecha, id_usuario) VALUES (1, 'INFO', 'Bienvenido a nuestro servicio de suscripciones', SYSDATE, usuario_seq.CURRVAL);

COMMIT;