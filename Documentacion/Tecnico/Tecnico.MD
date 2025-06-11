# Manual Tecnico
## Arquitectura del proyecto
![Arquitectura del Proyecto](.//img/Arquitectura.png)
## Base de datos

## Backend

### Autenticación y perfil.

1. Registro del usuario:
    - **Ruta:** /api/register
    - **Método:** POST
    - **Parámetros**
    ```json
    {  
    "nombre_completo": "string (requerido) - Nombre y apellidos completos",
    "nombre_usuario": "string (requerido) - Username único",
    "correo": "string (requerido) - Email único",
    "password": "string (requerido) - Contraseña",
    "id_pais": "integer (requerido) - ID del país",
    "numero": "string (requerido) - Número de teléfono",
    "id_extension": "integer (requerido) - ID de la extensión telefónica"
    }
    ```

2. Inicio de sesión:
    - **Ruta:** /api/login
    - **Método:** POST
    - **Parámetros**
    ```json
    {
    "correo": "string (requerido) - Email del usuario",
    "password": "string (requerido) - Contraseña del usuario"
    }
    ```

3. Obtener perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

4. Actualizar perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre del usuario",
        "apellido": "string (requerido) - Apellido del usuario",
        "correo": "string (requerido) - Email",
        "nombre_usuario": "string (requerido) - Username",
        "id_pais": "integer (requerido) - ID del país",
        "numero": "string (requerido) - Número de teléfono",
        "id_extension": "integer (requerido) - ID de extensión",
        "password": "string (opcional) - Nueva contraseña",
        "verificado": "integer (opcional) - Estado de verificación"
    }    
    ```

5. Verificar email de usuario:
    - **Ruta:** /api/user/verify-email
    - **Método:** POST
    - **Headers:** "Authorization" : `"Bearer <token>"`

### Administrador:

#### Usuarios:

1. Obtener todos los usuarios:
    - **Ruta:** /api/admin/users
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

2. Obtener usuario por ID:
    - **Ruta:** /api/admin/users/{id}
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "id": "integer (requerido) - ID del usuario"
    }
    ```

3. Actualizar usuario:
    - **Ruta:** /api/admin/users/{id}
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre",
        "apellido": "string (requerido) - Apellido",
        "correo": "string (requerido) - Email",
        "nombre_usuario": "string (requerido) - Username",
        "id_pais": "integer (requerido) - ID del país",
        "numero": "string (requerido) - Número de teléfono",
        "id_extension": "integer (requerido) - ID de extensión",
        "password": "string (opcional) - Nueva contraseña",
        "verificado": "integer (opcional) - Estado de verificación"
    }
    ```

4. Activar/desactivar usuario:
    - **Ruta:** /api/admin/users/{user_id}/toggle-status
    - **Método:** PUT
    - **Headers:** "Authorization" :`"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "activo": "boolean (requerido) - true es activo, false es inactivo"
    }
    ```

5. Eliminar usuario (logicamente):
    - **Ruta:** /api/admin/users/{id}
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`

### Suscripciones:
1. Obtener todas las suscripciones:
    - **Ruta:** /api/admin/subscriptions
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros:**
    ```json
    {
        "service_type": "string (opcional) - Filtrar por tipo de servicio",
        "date": "string (opcional) - Filtrar por fecha de creación (YYYY-MM)",
    }
    ```

2. Obtener suscripción por ID:
    - **Ruta:** /api/admin/subscriptions/{id}
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "id": "integer (requerido) - ID de la suscripción"
    }
    ```

3. Obtener estadísticas de suscripciones:
    - **Ruta:** /api/admin/subscriptions/stats
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

4. Actualizar estado de suscripción:
    - **Ruta:** /api/admin/subscriptions/{id}/status
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "estado": "string (requerido) - ID del nuevo estado."
    }
    ```

5. Obtener filtros:
    - **Ruta:** /api/admin/subscriptions/filters-options
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

#### Servicios:
1. Obtener todos los servicios:
    - **Ruta:** /api/admin/services
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

2. Obtener servicio por ID:
    - **Ruta:** /api/admin/services/{id}
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "id": "integer (requerido) - ID del servicio"
    }
    ```

3. Crear nuevo servicio:
    - **Ruta:** /api/admin/services
    - **Método:** POST
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre del servicio",
        "descripcion": "string (requerido) - Descripción del servicio",
        "precio": "number (requerido) - Precio de suscripción",
        "id_categoria": "integer (requerido) - ID de la categoría",
        "id_tiempo": "integer (requerido) - ID del tiempo de servicio"
    }
    ```

4. Actualizar servicio:
    - **Ruta:** /api/admin/services/{id}
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre del servicio",
        "descripcion": "string (requerido) - Descripción del servicio",
        "precio": "number (requerido) - Precio de suscripción",
        "id_categoria": "integer (requerido) - ID de la categoría",
        "id_tiempo": "integer (requerido) - ID del tiempo de servicio"
    }
    ```

5. Eliminar servicio (lógicamente):
    - **Ruta:** /api/admin/services/{id}
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`

### Categorías:
1. Obtener todas las categorías:
    - **Ruta:** /api/admin/categories
    - **Método:** GET

2. Obtener tiempo de servicio:
    - **Ruta:** /api/admin/service-times
    - **Método:** GET

#### Metricas:
1. Obtener conteo de usuarios:
    - **Ruta:** /api/admin/metrics/user-count
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

2. Obtener servicio más suscrito:
    - **Ruta:** /api/admin/metrics/top-service
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

3. Obtener ingresos por mes:
    - **Ruta:** /api/admin/metrics/monthly-revenue
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

4. Obtener suscripciones activas/inactivas:
    - **Ruta:** /api/admin/metrics/subscription-status
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`