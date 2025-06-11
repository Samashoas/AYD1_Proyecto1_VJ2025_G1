# Requerimientos Funcionales

| **ID** | **Requerimiento**                                    | **Descripción**                                                                                                                                                          |
|--------|-------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| RF01   | Registro de usuario                                   | El sistema debe permitir que los usuarios se registren proporcionando su nombre, correo electrónico y una contraseña.                                                     |
| RF02   | Inicio de sesión                                      | El sistema debe permitir el inicio de sesión con correo electrónico y contraseña. Se debe permitir recuperación de contraseña en caso de olvido.                         |
| RF03   | Gestión de perfil                                     | Los usuarios deben poder actualizar su información personal y cambiar su contraseña desde su panel de usuario.                                                           |
| RF04   | Exploración y suscripción a servicios                 | Los usuarios deben poder explorar los servicios disponibles, filtrarlos por categoría y suscribirse seleccionando un plan y un método de pago.                           |
| RF05   | Gestión de suscripciones                              | Los usuarios deben poder ver el historial de sus suscripciones, el estado de las mismas, y cancelarlas si lo desean.                                                       |
| RF06   | Métodos de pago                                       | Los usuarios deben poder registrar, editar y eliminar métodos de pago (tarjetas de crédito/débito o cartera digital).                                                      |
| RF07   | Seguimiento de gastos                                 | Los usuarios deben poder visualizar gráficos y estadísticas personales de sus gastos en suscripciones mensuales o anuales.                                                 |
| RF08   | Generación de reportes (Administrador)                | El administrador debe poder generar y descargar reportes sobre suscripciones, por usuario o por categoría, e ingresos totales.                                           |
| RF09   | Gestión de usuarios (Administrador)                   | El administrador debe poder ver, editar, activar, desactivar o eliminar cuentas de usuario desde el panel de administración.                                              |
| RF10   | Gestión de servicios disponibles (Administrador)      | El administrador debe poder agregar, editar o eliminar servicios de suscripción en la plataforma.                                                                        |
| RF11   | Panel de control (Administrador)                      | El administrador debe poder visualizar métricas del sistema como número de usuarios, ingresos mensuales, suscripciones activas/inactivas, etc.                           |

---

# Requerimientos No Funcionales

| **ID** | **Requerimiento**                                    | **Descripción**                                                                                                                                                          |
|--------|-------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| RNF01  | Rendimiento                                           | El sistema debe ser capaz de manejar hasta 1,000 usuarios simultáneos sin afectar la experiencia del usuario. Las consultas y actualizaciones deben completarse en menos de 3 segundos. |
| RNF02  | Disponibilidad                                        | El sistema debe estar disponible al menos el 99.5% del tiempo durante las horas pico. El tiempo de inactividad planificado para mantenimiento no debe superar 4 horas mensuales. |
| RNF03  | Escalabilidad                                         | El sistema debe ser escalable para soportar el crecimiento de usuarios y suscripciones sin necesidad de reestructuración mayor.                                           |
| RNF04  | Seguridad                                             | El sistema debe usar HTTPS para las transacciones, implementar autenticación multifactor (MFA) para administradores y almacenar contraseñas de manera segura con técnicas de hash. |
| RNF05  | Usabilidad                                            | El sistema debe ser fácil de usar para los usuarios sin conocimientos técnicos y debe ser accesible desde dispositivos móviles mediante diseño responsive.               |
| RNF06  | Cumplimiento legal                                    | El sistema debe cumplir con normativas de protección de datos como GDPR y permitir la exportación o eliminación de datos personales a solicitud del usuario.              |
| RNF07  | Mantenimiento                                         | El sistema debe permitir actualizaciones y mantenimiento sin interrumpir el servicio. Los errores deben ser registrados para facilitar el diagnóstico y la solución.     |
| RNF08  | Interoperabilidad                                     | El sistema debe ser compatible con navegadores web modernos (Chrome, Firefox, Safari, Edge) y debe permitir integrarse con servicios de pago como PayPal y Stripe.      |

