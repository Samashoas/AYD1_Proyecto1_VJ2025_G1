import cx_Oracle

try:
    connection = cx_Oracle.connect(
        user="SYSTEM",
        password="1234",  # Cambia por la contraseña real
        dsn="localhost:1521/XE"
    )
    print("Conexión exitosa!")
    connection.close()
except Exception as e:
    print(f"Error de conexión: {e}")