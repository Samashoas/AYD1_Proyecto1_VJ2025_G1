# Manual Tecnico
## Arquitectura del proyecto
![Arquitectura del Proyecto](.//img/Arquitectura.png)
## Base de datos
Se hará uso de docker para poder levantar el host que nos servirá para levantar nuestro servidor, para esto necesitaremos lo siguiente:

* Instalar docker, el cual se puede obtener buscando docker en el navegador, de igual forma aquí hay un video para realizar todo el proceso de instalación:

   [Instalacion de docker](https://www.youtube.com/watch?v=ZyBBv1JmnWQ)

* Buscar la imagen oficial de oracle en docker hub

```bash
$ docker search oracle/database
```

* Descargar la iamgen de Oracle

```bash
$ docker pull gvenzl/oracle-xe
```

* Crear y ejecutar el contenedor

```bash
$ docker run -d --name oracle-xe -p 1521:1521 -p 5500:5500 -e ORACLE_PASSWORD=your_password gvenzl/oracle-xe
```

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

## Frontend


## 1. Introducción
Este documento describe los aspectos técnicos clave del sistema de **gestión de suscripciones**, una plataforma web orientada al control de servicios suscritos por usuarios.

## 2. Objetivo del Sistema
Permitir a los usuarios administrar de forma eficiente, segura y centralizada sus suscripciones a servicios digitales, con un enfoque en el control financiero personal.

## 3. Arquitectura del Sistema
- **Frontend**: Cliente web basado en SPA (Single Page Application) utilizando Vite + React.
- **Backend**: Python
- **Base de datos**:  MySQL .


### Diagrama de Arquitectura
(Samayoa aqui es donde iria los diagramas supongo xD )

## 4. Tecnologías Utilizadas
| Componente           | Tecnología             |
|----------------------|------------------------|
| Frontend             | React / Vue.js         |
| Backend              | Node.js / Express.js   |
| Base de Datos        | PostgreSQL / MySQL     |
| Estilo               |  Bootstrap             |
| Control de Versiones | Git, GitLab/GitHub     |

## 5. Diseño de la Base de Datos
> Diagrama entidad-relación (ER) con entidades como:
- Usuarios
- Servicios
- Suscripciones
- Métodos de pago
- Recargas
- Transacciones

## 6. Frontend

En esta parte se explicara detalladamente las funciones principales del frontend

- **Organización del proyecto**: El frontend esta organizado con usa como carpeta principal srv donde se encuentran, componentes, imgs, pages, services y vcss 
las cuales contienen archivos importantens para el correcto funcionamiento del frontend 

- ![alt text](./img/fnt.png)

- **Dashboard.jsx**: El componenten "Dashboar" tiene la interfaz principal para usuarios autenticados y para el administrador 
 Utiliza useAuten(): para obtener:
  - user: datos del usuario actual.
  - logout(): función para cerrar sesión.
  - isAdmin(): determina si el usuario es administrador.
  - useNavigate(): permite navegación entre rutas.

  El panel de administrador tiene: 
  - Acceso a secciones de administración:
  - Usuarios, Suscripciones, Servicios
  - Panel de Control, Reportes
  - Descarga de reportes PDF desde `/public/pdfs`.

    ![alt text](./img/padmin.png)

- **GestionUsers.jsx**: Este archivo permite al administrador gestionar usuario dentro del sistema

    ### Funciones Principales: 
    - loadUsers(): obtiene lista de usuarios autenticados.
    ![alt text](./img/gt3.png)
    - handleEdit(id): navega a la vista de edición del usuario.
    ![alt text](./img/gt2.png)
    - handleToggleActive(id): activa/desactiva estado del usuario.
     ![alt text](./img/gt1.png)
    - handleDelete(id): elimina/deshabilita el usuario.
    ![alt text](./img/gt4.png)

- **Auten.jsx**: Este archivo implementa un contexto de autenticación personalizado usando React (createContext, useState, useEffect) y axios para conectarse con un backend REST (por defecto en `http://127.0.0.1:5000`).

    ### Funciones Principales 

    - register: Registra un nuevo usuario con los siguientes datos:
    name, username, email, password, country, phoneCode, phoneNumber.
    ![alt text](./img/reg1.png)

    - Login (email, password):
    Inicia sesión con email y contraseña.

        Si es exitoso, guarda los datos del usuario y su token en la base de datos

        Determina el rol (admin o user) y permisos del usuario
        ![alt text](./img/reg2.png)

    - Logout(): Cierra la sesión:
        
        Resetea el estado del usuario a null  
        ![alt text](./img/reg3.png) 

    - updateUsuer(updatedUserData): Actualiza los datos del usuario autenticado, antes de hacer la actualización verifica que el correo, usuario y numero de telefono no este en la base de datos
    ![alt text](./img/reg4.png)

- **contraolvidada.jsx**: Este componente permite a los usuarios solicitar un enlace para recuperar su contraseña olvidada.

    ### Funcionalidad Principal

    - Estado Local: 
        - email: Almacena el correo electrónico ingresado por el usuario
        - message: mensaje que informa sobre el envío del enlace de recuperación

    - HandleSubmit(e): 
        - Previene el comportamiento por defecto del formulario
        - Simula el envio de un correo de recuperación mostrando un mensaje 

    ![alt text](./img/fgps.png)        

- **login.jsx** 

    Este componente React gestiona el inicio de sesión de usuarios, mostrando formularios, validación, y mensajes de estado.

    ### Funciones principales

    - Estados Locales:
        - email: para almacenar el correo ingresado
        - passaword: para almacenar la contraseña
        - error: para mostrar mensajes de error
        - sucess: para mostrar mensajes de éxito
    - Login y Loading: provienen del hook personalizado useAuten()

    - handleSubmit(e):
        - Previene la acción por defecto.
        - Intenta iniciar sesión llamado a login(email, passaword)
        - Si el login es exitoso, muestra un mensaje de exito y redirige según el usuario (admin o usuario)
        - Si fall, muestra mensaje de error detallados
    - Renderiza: 
        - Formularios con inputs para email y contraseña
        - Botón que muestra un spinner durante la carga
        - Alertas para erroes o mensajes de éxito
        - Enlances para recuperar contraseña y registrarse 

    ![alt text](./img/logi.png)  

- **Register.jsx** 

    Este componente forma parte de una aplicación React que permite registrar nuevos usuarios a través de un formulario visual. Se conecta con el contexto de autenticación useAuten() y hace uso de react-router-dom para redireccionar a la página de inicio de sesión tras un registro exitoso.
    ![alt text](./img/reg.png)

- **Esuscripciones.jsx** 
    Este componente permite a los usuarios explorar, filtrar y suscribirse a diferentes servicios utilizando métodos de pago simulados, incluyendo una cartera digital. Es parte de una aplicación que maneja usuarios autenticados y datos almacenados en la base de datos.

    ![alt text](./img/esus1.png)

    - Exploración de Servicios
        - Visualización de servicios disponibles para suscripciones
        - Filtros por nombre del servicio y tipo de servicio
    - Gestión de Pagos 
        - Simulación de pagos usando: 
            - Cartera digital
            - Metodos registrados (tarjetas de cretido o debito)
        - Control de saldo en la cartera
        - Registro de transacciones locales
    - Suscripciones 
        - Verificación de suscripcionmes activas existenes
        - Creación de nuevas suscripciones con fechas de inicio y final 
    - Notificaciones 
        - Se genera una notificación cada vez que el usuario se suscribe
        - Asignación de ID unicos para cada suscripcion enlazados a un usuario
    - Tecnologias usadas
        - React.js: Biblioteca principal para la construcción del UI.
        - React Bootstrap: Para componentes de UI como Alert y Badge.
        - LocalStorage: Para simular backend y persistencia.
        - Custom Hooks: Uso de useAuten para autenticación del usuario.   
        

    
    ![alt text](./img/esus2.png)

- **Suscripciones.jsx** 
    Este componente permite a los administradores visualizar, filtrar y gestionar las suscripciones de los usuarios dentro del sistema.

    - ### Funcionalidas 
        - Visualización de estadísticas generales sobre las suscripciones
        - Filtrados por estado, categoría de servicio y fecha de vencimiento
        - Visualización detallada de una suscripción mediantes un modal
        - Actualización del estado de uuna suscripción.
        - Feedback mediante mensajes de éxito y error
        - Manejo de sesión y permisos (solo administrador)
    - ### Requisitos de Autenticación 
        Este componente utiliza JWT almacenado en la base de datos para autenticar las peticiones. El token debe estar disponible bajo la clave token.
    ![alt text](./img/susc.png)    

Agradecimientos especiales: [Agradecimientos](https://www.youtube.com/watch?v=NgTuXg8tcD4&t=12s)
Version: v1.0.1