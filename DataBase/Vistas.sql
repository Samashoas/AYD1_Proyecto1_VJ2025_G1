--VISTA PARA VER USUARIOS REGISTRADOS (UNICAMENTE MUESTRA LOS USUARIOS HABILITADOS = 1)
CREATE VIEW vw_usuarios_registrados AS
SELECT 
    u.id AS usuario_id,
    u.nombre AS nombre_usuario,
    u.apellido AS apellido_usuario,
    iu.correo AS correo_usuario,
    iu.nombre_usuario AS nombre_usuario_info,
    iu.verificado AS verificado_info,
    t.numero AS numero_telefono,
    e.codigo AS codigo_extension,
    p.nombre AS pais_nombre
FROM
    USUARIO u
JOIN
    INFO_USUARIO iu ON u.id_info_usuario = iu.id
JOIN
    TELEFONO t ON iu.id_telefono = t.id
JOIN
    EXTENSION e ON t.id_extension = e.id
JOIN
    PAIS p ON iu.id_pais = p.id
WHERE
    u.habilitado = 1;
