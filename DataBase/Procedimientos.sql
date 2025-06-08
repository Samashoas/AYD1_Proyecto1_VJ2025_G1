--PROCEDIMIENTO UTILIZADO PARA REGISTRAR USUARIOS NUEVOS
/*
BEGIN
        sp_register_new_user('Daniel', 'Guzman', 'DAG@gmail.com', 'DAGS', 'DAGSXPASS',1, 55871751, 1, 1);
END;
/
*/

CREATE OR REPLACE PROCEDURE sp_register_new_user(
    p_nombre IN VARCHAR2,
    p_apellido IN VARCHAR2,
    p_correo IN VARCHAR2,
    p_nombre_usuario IN VARCHAR2,
    p_user_password IN VARCHAR2,
    p_verificado IN NUMBER DEFAULT 0,
    p_numero_telefono IN NUMBER,
    p_id_pais IN NUMBER,
    p_id_extension IN NUMBER,
    p_habilitado IN NUMBER DEFAULT 1
)AS
    v_correo_count NUMBER;
    v_usuario_count NUMBER;
    v_password_count NUMBER;
    e_correo_exists EXCEPTION;
    e_usuario_exists EXCEPTION;
    e_password_invalid EXCEPTION;
    e_usuario_deshabilitado EXCEPTION;
BEGIN
    --Validar que el correo no exista
    SELECT COUNT(*) INTO v_correo_count
    FROM INFO_USUARIO
    WHERE correo = p_correo;

    IF v_correo_count > 0 THEN
        RAISE e_correo_exists;
    END IF;

    --Validar que el nombre de usuario no exista
    SELECT COUNT(*) INTO v_usuario_count
    FROM INFO_USUARIO
    WHERE nombre_usuario = p_nombre_usuario;

    IF v_usuario_count > 0 THEN
        RAISE e_usuario_exists;
    END IF;

    --validar que la contraseña no exista
    SELECT COUNT(*) INTO v_password_count
    FROM INFO_USUARIO
    WHERE user_password = p_user_password;

    IF v_password_count > 0 THEN
        RAISE e_password_invalid;
    END IF;

    -- Insertar en la tabla TELEFONO
    INSERT INTO TELEFONO (id, numero, id_extension)
    VALUES (telefono_seq.NEXTVAL, p_numero_telefono, p_id_extension);

    -- Insertar en la tabla INFO_USUARIO
    INSERT INTO INFO_USUARIO (id, correo, nombre_usuario, user_password, verificado, id_telefono, id_pais)
    VALUES (info_usuario_seq.NEXTVAL, p_correo, p_nombre_usuario, p_user_password, 0,
            telefono_seq.CURRVAL, p_id_pais);

    -- Insertar en la tabla USUARIO
    INSERT INTO USUARIO (id, nombre, apellido, id_info_usuario, activo, habilitado)
    VALUES (usuario_seq.NEXTVAL, p_nombre, p_apellido, info_usuario_seq.CURRVAL, 1, p_habilitado);
    
    COMMIT;
END;
/

--PROCEDIMIENTO PARA REGISTRAR UN NUEVO TIPO DE SERVICIO
CREATE OR REPLACE PROCEDURE sp_register_new_TypeService(
    p_nombre IN VARCHAR2,
    p_descripccion IN VARCHAR2,
    p_id_categoria_servicio IN NUMBER
) AS
    v_tipo_servicio_count NUMBER;
    e_tipo_servicio_exists EXCEPTION;
    v_categoria_servicio_count NUMBER;
    e_categoria_servicio_not_exists EXCEPTION;
BEGIN
    -- Validar que el tipo de servicio no exista
    SELECT COUNT(*) INTO v_tipo_servicio_count
    FROM TIPO_SERVICIO
    WHERE nombre = p_nombre;

    IF v_tipo_servicio_count > 0 THEN
        RAISE e_tipo_servicio_exists;
    END IF;
    --Validar que la categoría de servicio exista
    SELECT COUNT(*) INTO v_categoria_servicio_count
    FROM CATEGORIA_SERVICIO
    WHERE id = p_id_categoria_servicio;
    IF v_categoria_servicio_count = 0 THEN
        RAISE e_categoria_servicio_not_exists;
    END IF;

    -- Insertar en la tabla TIPO_SERVICIO
    INSERT INTO TIPO_SERVICIO (id, nombre, descripccion, id_categioria_servicio)
    VALUES (tipo_servicio_seq.NEXTVAL, p_nombre, p_descripccion, p_id_categoria_servicio);

    COMMIT;
END;
/
--PROCEDIMIENTO PARA REGISTRAR UN NUEVO SERVICIO
CREATE OR REPLACE PROCEDURE sp_register_new_service(
    p_precio_suscripcion IN NUMBER,
    p_id_tiempo_servicio IN NUMBER,
    p_id_tipo_servicio IN NUMBER
) AS
    v_servicio_count NUMBER;
    e_servicio_exists EXCEPTION;
    v_tiempo_servicio_count NUMBER;
    e_tiempo_servicio_not_exists EXCEPTION;
    v_tipo_servicio_count NUMBER;
    e_tipo_servicio_not_exists EXCEPTION;
BEGIN
    -- Validar que el servicio no exista
    SELECT COUNT(*) INTO v_servicio_count
    FROM SERVICIO
    WHERE precio_suscripcion = p_precio_suscripcion AND id_tiempo_servicio = p_id_tiempo_servicio AND id_tipo_servicio = p_id_tipo_servicio;

    IF v_servicio_count > 0 THEN
        RAISE e_servicio_exists;
    END IF;

    -- Validar que el tiempo de servicio exista
    SELECT COUNT(*) INTO v_tiempo_servicio_count
    FROM TIEMPO_SERVICIO
    WHERE id = p_id_tiempo_servicio;

    IF v_tiempo_servicio_count = 0 THEN
        RAISE e_tiempo_servicio_not_exists;
    END IF;

    -- Validar que el tipo de servicio exista
    SELECT COUNT(*) INTO v_tipo_servicio_count
    FROM TIPO_SERVICIO
    WHERE id = p_id_tipo_servicio;

    IF v_tipo_servicio_count = 0 THEN
        RAISE e_tipo_servicio_not_exists;
    END IF;

    -- Insertar en la tabla SERVICIO
    INSERT INTO SERVICIO (id, precio_suscripcion, id_tiempo_servicio, id_tipo_servicio)
    VALUES (servicio_seq.NEXTVAL, p_precio_suscripcion, p_id_tiempo_servicio, p_id_tipo_servicio);

    COMMIT;
END;
/
/*
BEGIN
    sp_update_user_info(3,'Josue', 'Samayoa', 'jss@gmail.com', 'jsssamayoa', '123ss45hash', 1, 55871751, 1, 1);
END;
/
*/

--PROCEDIMIENTO PARA QUE EL ADMINISTRADOR Y EL USUARIO PUEDA ACTUALIZAR SU INFORMACION
CREATE OR REPLACE PROCEDURE sp_update_user_info(
    p_id_usuario IN NUMBER,
    p_nombre IN VARCHAR2,
    p_apellido IN VARCHAR2,
    p_correo IN VARCHAR2,
    p_nombre_usuario IN VARCHAR2,
    p_user_password IN VARCHAR2,
    p_verificado IN NUMBER,
    p_numero_telefono IN NUMBER,
    p_id_pais IN NUMBER,
    p_id_extension IN NUMBER
) AS
    v_correo_count NUMBER;
    v_usuario_count NUMBER;
    v_password_count NUMBER;
    v_habilitado NUMBER;
    e_correo_exists EXCEPTION;
    e_usuario_exists EXCEPTION;
    e_password_invalid EXCEPTION;
    e_usuario_deshabilitado EXCEPTION;
BEGIN
    --Verifica si el usuario está habilitado(1 = habilitado, 0 = deshabilitado)
    SELECT habilitado INTO v_habilitado
    FROM USUARIO
    WHERE id = p_id_usuario;

    IF v_habilitado = 0 THEN
        RAISE e_usuario_deshabilitado;
    END IF;

    -- Validar que el correo no exista para otro usuario
    SELECT COUNT(*) INTO v_correo_count
    FROM INFO_USUARIO
    WHERE correo = p_correo AND id != (SELECT id_info_usuario FROM USUARIO WHERE id = p_id_usuario);

    IF v_correo_count > 0 THEN
        RAISE e_correo_exists;
    END IF;

    -- Validar que el nombre de usuario no exista para otro usuario
    SELECT COUNT(*) INTO v_usuario_count
    FROM INFO_USUARIO
    WHERE nombre_usuario = p_nombre_usuario AND id != (SELECT id_info_usuario FROM USUARIO WHERE id = p_id_usuario);

    IF v_usuario_count > 0 THEN
        RAISE e_usuario_exists;
    END IF;

    -- Validar que la contraseña no exista para otro usuario
    SELECT COUNT(*) INTO v_password_count
    FROM INFO_USUARIO
    WHERE user_password = p_user_password AND id != (SELECT id_info_usuario FROM USUARIO WHERE id = p_id_usuario);

    IF v_password_count > 0 THEN
        RAISE e_password_invalid;
    END IF;

    -- Actualizar en la tabla TELEFONO
    UPDATE TELEFONO SET numero = p_numero_telefono, id_extension = p_id_extension
    WHERE id = (SELECT id_telefono FROM INFO_USUARIO WHERE id = (SELECT id_info_usuario FROM USUARIO WHERE id = p_id_usuario));

    -- Actualizar en la tabla INFO_USUARIO
    UPDATE INFO_USUARIO SET correo = p_correo, nombre_usuario = p_nombre_usuario, user_password = p_user_password,
                            verificado = p_verificado, id_pais = p_id_pais
    WHERE id = (SELECT id_info_usuario FROM USUARIO WHERE id = p_id_usuario);

    -- Actualizar en la tabla USUARIO
    UPDATE USUARIO SET nombre = p_nombre, apellido = p_apellido, activo = 1, habilitado = 1,
                       update_date = SYSDATE
    WHERE id = p_id_usuario;

    COMMIT;
END;
/


--PROCEDIMIENTO PARA ACTIVAR O DESACTIVAR UN USUARIO(1 = activo, 0 = inactivo)
CREATE OR REPLACE PROCEDURE sp_toggle_user_status(
    p_id_usuario IN NUMBER,
    p_activo IN NUMBER
) AS
    v_habilitado NUMBER;
    e_usuario_deshabilitado EXCEPTION;
BEGIN
    -- Verifica si el usuario está habilitado(1 = habilitado, 0 = deshabilitado)
    SELECT habilitado INTO v_habilitado
    FROM USUARIO
    WHERE id = p_id_usuario;

    IF v_habilitado = 0 THEN
        RAISE e_usuario_deshabilitado;
    END IF;

    -- Actualizar el estado del usuario
    UPDATE USUARIO SET activo = p_activo, update_date = SYSDATE
    WHERE id = p_id_usuario;

    COMMIT;
END;
/

--PROCEDIMIENTO PARA ELIMINAR UN USUARIO (ES UN DELETE LOGICO, NO SE ELIMINA FISICAMENTE)
CREATE OR REPLACE PROCEDURE sp_logic_delete_user(
    p_id_usuario IN NUMBER,
    p_habilitado IN NUMBER
) AS
    v_habilitado NUMBER;
    e_usuario_deshabilitado EXCEPTION;
BEGIN
    -- Verifica si el usuario está habilitado(1 = habilitado, 0 = deshabilitado)
    SELECT habilitado INTO v_habilitado
    FROM USUARIO
    WHERE id = p_id_usuario;

    IF v_habilitado = 0 THEN
        RAISE e_usuario_deshabilitado;
    END IF;
    -- Actualizar el estado del usuario
    UPDATE USUARIO SET habilitado = p_habilitado, update_date = SYSDATE
    WHERE id = p_id_usuario;

    COMMIT;
END;
/

BEGIN
    sp_register_new_TypeService('Github Pro', 'Servicio Premium de github', 5);
END;
/

BEGIN
    sp_register_new_service(19.99, 1, 6);
END;
/