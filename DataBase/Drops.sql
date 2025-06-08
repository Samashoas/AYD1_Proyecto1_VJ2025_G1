/*
Utilizar SOLO EN CASO DE EMERGENCIA
SE ELIMINAN TODAS LAS TABLAS DEL ESQUEMA ACTUAL
SE ELIMINAN TODAS LAS SECUENCIAS DEL ESQUEAMA ACTUAL
SE ELIMINAN TODOS LOS PROCEDIMIENTOS DEL ESQUEMA ACTUAL
*/

BEGIN
   FOR cur_rec IN (SELECT table_name FROM user_tables) LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP TABLE ' || cur_rec.table_name || ' CASCADE CONSTRAINTS PURGE';
      EXCEPTION
         WHEN OTHERS THEN NULL;
      END;
   END LOOP;
END;
/

BEGIN 
   FOR seq_rec IN (SELECT sequence_name FROM user_sequences) LOOP
      BEGIN
         EXECUTE IMMEDIATE 'DROP SEQUENCE ' || seq_rec.sequence_name;
         DBMS_OUTPUT.PUT_LINE('Secuencia eliminada ' || seq_rec.sequence_name );
      EXCEPTION
         WHEN OTHERS THEN NULL;
         END;
   END LOOP;
END;
/

DROP PROCEDURE sp_register_new_user;
DROP PROCEDURE sp_update_user_info;
DROP PROCEDURE sp_toggle_user_status;
DROP PROCEDURE sp_logic_delete_user;
DROP PROCEDURE sp_register_new_service;