# 📖 Manual de Usuario - Plataforma de gestión de suscripciones 

El manual de usuario será de utilidad para el usuario de como puede usar y gestionar el programa correctamente
asi mismo este manual tecnico es del grupo#1 de Analisis y diseño de sistemas 1 conformado por

- Jose Daniel Guzmán Hernández - 202111612  
- Luis Antonio Castro Padilla  - 202109750
- Juan Pablo Samayoa Ruiz      - 202109705


---

## 📋 Índice

- [1. Introducción](#1-introducción)
- [2. Requisitos](#2-requisitos)
- [3. Instalación y acceso](#3-instalación-y-acceso)
- [4. Roles y permisos](#4-roles-y-permisos)
- [5. Uso del sistema](#5-uso-del-sistema)
  - [5.1 Inicio de sesión](#51-inicio-de-sesión)
  - [5.2 Dashboard](#52-Dashboard)
  - [5.3 Dashboard administrador](#53-dashboard_admin)
- [6. Preguntas frecuentes (FAQ)](#6-preguntas-frecuentes-faq)
- [7. Soporte y contacto](#7-soporte-y-contacto)

---

## 1. Introducción

El sistema de gestión de suscripciones permite administrar de forma eficiente los servicios asignados a cada usuario. Se puede consultar el estado de cada suscripción (activa, cancelada, vencida), así como crear, editar o eliminar registros.

---

## 2. Requisitos

- Navegador web actualizado (Chrome, Firefox, Edge)
- Conexión a Internet
- Usuario registrado en el sistema

---

## 3. Instalación y acceso

 Para la instalación del programa solo es necesario meterse a la ruta donde esta el programa y ejecutar una terminal con los siguientes comandos

- npm install
- npm run dev

De esta manera se ejecutara el programa de manera local para posteriormente poderse subiri a un servidor para que los usuarios puedan hacer uso del servicio

de manera local se debe de abrir un puerto como esta imagen 

![Dirección en local host](.//imgs/local.png)

## 4. Roles y Permisos

El presente programa tiene dos tipos de Roles el de usuario y administrador, en este caso solo se tiene un usuario de administrador quemado con credenciales admin@gmail.com y contraseña 123456 

El rol de usuario se puede probar ingresando un nuevo usuario desde el panel de administrador 

## 5. Uso del sistema

En esta parte se explicara detalladamente como es el flujo del sistema y las diferentes partes que se tiene tanto como las vistas del usuario y la vista de administrador 


- ## 5.1 Inicio de sesión 
>Cuando se ejecuta el programa lo primero que se ve es el inicio de sesión 

>![Inicio de sesión](.///imgs/log.png)


>En este apartado se tienen varios componenten los primeros dos son los necesarios para el iniciso de sesión y presionando el boton de ingresar se podrá iniciar sesión si el usuario y contraseña 

- ## 5.1.1 Olvidaste tu contraña?
>En este apartado se podra colocar el correo del usuario el cual se le olvidó la contraseña y se le mandara un correo en el cual el pueda restablecer su contraseña 

>![contra](.//imgs/pasw.png)


- ## 5.1.2 Registro  
>Este apartado se podra registrar un usuario si no se tiene el mismo usuario, correo, numero de telefono el usuario podra registrarse correctamente

>![alt text](.//imgs/reg.png)

- ## 5.2 Dashboard Usuario
El dashboard de usuario se muestra cuando un usuario se inicia sesión correctamente


![alt text](.//imgs/usr.png)

Acontinuación se detallará todos los componentes del panel de usuario

- ## 5.2.1 Mi perfil

>En este apartado el usuario puede cambiar su información personal, se hacen validaciones para que el usuario no pueda ingresar datos ya registrados como el Usuario, Numero de telefono y correo

>![alt text](.//imgs/mp.png)

- ## 5.2.2 Notificaciones

>El usuario podra recibir notifiaciones de sus suscripciones, pagos y cancelación de suscripciones que el realize.

>![alt text](.//imgs/nt.png)

- ## 5.2.3 Seguimiento de gastos

>En esta parte el usuario podra llevar un seguimiento de los gastos que el ha hecho y las suscripciones que tiene activa, tambien podra visualizar las suscripciones porcategoria 

>![alt text](.//imgs/sg.png)

- ## 5.2.3 Exploración de suscripciones

>Aqui el usuario podra visualizar las suscripciones disponibles las cuales el puede adquirir, tambien podra ver el saldo disponible que tiene y sus diferentes metodos de pagos 


>![alt text](.//imgs/susc.png)

- ## 5.2.4 Gestión de suscripciones

>El usuario podra ver las suscripciones que el tiene asignadas, tambien puede ver el estado, el inicio de la adquisición del servicio y su fecha de vencimiento 

>![alt text](.//imgs/gs.png)

- ## 5.2.5 Metodos de pagos

>En este apartado el usuario podra crear, editar y eliminar los metodos de pagos que el tiene asignado para la comprar de suscripciones, tambien en la parte inferior se tiene el historial de transacciones 

>![alt text](.//imgs/mp1.png)

- ## 5.3 Dashboard Administrador 

En este apartado el administrador tendra control absoluto del sistema, el dashboard de administrador esta compuesto de los siguientes componentes

![alt text](.//imgs/adm.png)

- ## 5.3.1 Gestionar Usuarios

>En este apartado el administrador podra Crear, Elimiar, Editar y Activar los usuarios registrados en la pagina web

>![alt text](.//imgs/rus.png)

- ## 5.3.2 Gestionar Suscripciones

>Aqui el administrador podra asignar nuevas suscripciones a usuarios dependiendo de los servicios que se tengan disponibles, el administrador podra filtrar las suscripciones con su estado y fecha de vencimiento, tambien puede cambiar el estado de la misma y dar de baja una suscripcion al usuario que se tiene asignada.

>![alt text](.//imgs/gsu.png)

- ## 5.3.3 Servicio Disponibles

>El administrador podra generar servicios nuevos eligiendo el plan, nombre, valor y el tipo de servicio que se dara a los usuarios, tambien puede editar y eliminar los que ya estan registrados, tambien se pueden filtrar por tipo de servicio y por tipo de plan

>![alt text](.//imgs/srv.png)

- ## 5.3.4 Panel de control

>En este apartado se podran revisar metriscas de los gastos servicios populares, ingresos mensuales, numero de usaurios y suscripciones 

>![alt text](.//imgs/pcn.png)

- ## 5.3.5 Generar Reportes

>El administrador podrá generar reportes de suscripciones, ingresos y categorias los cuales se generan en PDF y se descargan automaticamente 

>![alt text](.//imgs/rep.png)

