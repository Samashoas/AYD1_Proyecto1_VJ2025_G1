import React, { useEffect, useState } from 'react';
import '../vcss/Notificaciones.css';
import { useAuten } from '../components/FuncSistemas/Auten';
import { Alert, ListGroup, Badge } from 'react-bootstrap';

const Notificaciones = () => {
    const { user } = useAuten();
    const [notificaciones, setNotificaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [configuracion, setConfiguracion] = useState({
        notifVencimiento: true,
        notifPagos: true,
        diasAnticipacion: 3
    });

    // Función para enviar notificaciones por correo
    const enviarNotificacionEmail = (usuarioEmail, asunto, mensaje) => {
        // En una implementación real, aquí iría el código para enviar el correo
        // Esto es solo una simulación para demostración
        console.log(`Enviando email a: ${usuarioEmail}`);
        console.log(`Asunto: ${asunto}`);
        console.log(`Mensaje: ${mensaje}`);
        
        // Guardar notificación en el historial
        const nuevaNotificacion = {
            id: Date.now(),
            fecha: new Date().toISOString(),
            email: usuarioEmail,
            asunto,
            mensaje,
            leida: false
        };
        
        setNotificaciones(prev => [nuevaNotificacion, ...prev]);
        localStorage.setItem(`notificaciones_${user?.id}`, JSON.stringify([nuevaNotificacion, ...notificaciones]));
    };

    // Verificar suscripciones próximas a vencer
    const verificarSuscripcionesProximas = () => {
        if (!user) return;
        
        const suscripciones = JSON.parse(localStorage.getItem("suscripciones")) || [];
        const usuarios = JSON.parse(localStorage.getItem('users')) || [];
        const servicios = JSON.parse(localStorage.getItem("servicios")) || [];
        
        const usuario = usuarios.find(u => u.id === user.id);
        if (!usuario || !usuario.email) return;
        
        const suscripcionesUsuario = suscripciones.filter(s => 
            s.ID_USUARIO === user.id && s.Estado === "Activa"
        );
        
        const hoy = new Date();
        const diasMs = configuracion.diasAnticipacion * 24 * 60 * 60 * 1000;
        
        suscripcionesUsuario.forEach(suscripcion => {
            const fechaVencimiento = new Date(suscripcion.Fecha_venc);
            const diferencia = fechaVencimiento - hoy;
            
            if (diferencia > 0 && diferencia <= diasMs) {
                const servicio = servicios.find(s => s.ID === suscripcion.ID_SERVICIO);
                if (servicio && configuracion.notifVencimiento) {
                    const asunto = `Tu suscripción a ${servicio.Nombre} está por vencer`;
                    const mensaje = `Hola ${usuario.nombre || ''},\n\nTu suscripción a ${servicio.Nombre} (${servicio.Plan}) está próxima a vencer el ${fechaVencimiento.toLocaleDateString()}.\n\nPor favor renueva tu suscripción para evitar interrupciones en el servicio.`;
                    
                    enviarNotificacionEmail(usuario.email, asunto, mensaje);
                }
            }
        });
    };

    // Verificar pagos confirmados
    const verificarPagosConfirmados = () => {
        if (!user) return;
        
        const pagos = JSON.parse(localStorage.getItem("pagos")) || [];
        const usuarios = JSON.parse(localStorage.getItem('users')) || [];
        const servicios = JSON.parse(localStorage.getItem("servicios")) || [];
        
        const usuario = usuarios.find(u => u.id === user.id);
        if (!usuario || !usuario.email) return;
        
        const pagosRecientes = pagos.filter(pago => 
            pago.ID_USUARIO === user.id && 
            pago.Estado === "Confirmado" &&
            // Verificar si es un pago reciente (últimas 24 horas)
            (new Date() - new Date(pago.Fecha)) < 24 * 60 * 60 * 1000
        );
        
        if (configuracion.notifPagos && pagosRecientes.length > 0) {
            pagosRecientes.forEach(pago => {
                const servicio = servicios.find(s => s.ID === pago.ID_SERVICIO);
                if (servicio) {
                    const asunto = `Confirmación de pago - ${servicio.Nombre}`;
                    const mensaje = `Hola ${usuario.nombre || ''},\n\nHemos recibido tu pago de $${pago.Monto} por tu suscripción a ${servicio.Nombre} (${servicio.Plan}).\n\nFecha: ${new Date(pago.Fecha).toLocaleDateString()}\nMétodo de pago: ${obtenerMetodoPago(pago.ID_METODO)}\n\n¡Gracias por tu preferencia!`;
                    
                    enviarNotificacionEmail(usuario.email, asunto, mensaje);
                }
            });
        }
    };

    const obtenerMetodoPago = (idMetodo) => {
        switch(idMetodo) {
            case 1: return "Tarjeta de crédito/débito";
            case 2: return "PayPal";
            case 3: return "Transferencia bancaria";
            default: return "Desconocido";
        }
    };

    // Cargar notificaciones y configuración al iniciar
    useEffect(() => {
        if (user) {
            try {
                // Cargar notificaciones existentes
                const notifsGuardadas = JSON.parse(localStorage.getItem(`notificaciones_${user.id}`)) || [];
                setNotificaciones(notifsGuardadas);
                
                // Cargar configuración
                const configGuardada = JSON.parse(localStorage.getItem(`configNotificaciones_${user.id}`));
                if (configGuardada) {
                    setConfiguracion(configGuardada);
                }
                
                // Verificar suscripciones y pagos periódicamente
                verificarSuscripcionesProximas();
                verificarPagosConfirmados();
                
                // Configurar verificación periódica (cada 24 horas)
                const intervalo = setInterval(() => {
                    verificarSuscripcionesProximas();
                    verificarPagosConfirmados();
                }, 24 * 60 * 60 * 1000);
                
                return () => clearInterval(intervalo);
            } catch (error) {
                console.error('Error cargando notificaciones:', error);
                setError('Error al cargar las notificaciones');
            } finally {
                setLoading(false);
            }
        }
    }, [user]);

    // Guardar configuración cuando cambia
    const handleConfigChange = (e) => {
        const { name, value, type, checked } = e.target;
        const newValue = type === 'checkbox' ? checked : value;
        
        const nuevaConfig = {
            ...configuracion,
            [name]: name === 'diasAnticipacion' ? parseInt(newValue) : newValue
        };
        
        setConfiguracion(nuevaConfig);
        if (user) {
            localStorage.setItem(`configNotificaciones_${user.id}`, JSON.stringify(nuevaConfig));
        }
    };

    // Marcar notificación como leída
    const marcarComoLeida = (id) => {
        const notifsActualizadas = notificaciones.map(notif => 
            notif.id === id ? { ...notif, leida: true } : notif
        );
        setNotificaciones(notifsActualizadas);
        if (user) {
            localStorage.setItem(`notificaciones_${user.id}`, JSON.stringify(notifsActualizadas));
        }
    };

    if (loading) return <div>Cargando notificaciones...</div>;
    if (error) return <Alert variant="danger">{error}</Alert>;
    if (!user) return <div>Debes iniciar sesión para ver tus notificaciones</div>;

    return (
        <div className="notificaciones-container">
            <h2>Notificaciones y Configuración</h2>
            
            <div className="configuracion-notificaciones">
                <h3>Preferencias de Notificación</h3>
                
                <div className="config-item">
                    <label>
                        <input
                            type="checkbox"
                            name="notifVencimiento"
                            checked={configuracion.notifVencimiento}
                            onChange={handleConfigChange}
                        />
                        Recibir notificaciones de suscripciones próximas a vencer
                    </label>
                </div>
                
                <div className="config-item">
                    <label>
                        <input
                            type="checkbox"
                            name="notifPagos"
                            checked={configuracion.notifPagos}
                            onChange={handleConfigChange}
                        />
                        Recibir confirmaciones de pago
                    </label>
                </div>
                
                <div className="config-item">
                    <label>
                        Notificar vencimientos con:
                        <select
                            name="diasAnticipacion"
                            value={configuracion.diasAnticipacion}
                            onChange={handleConfigChange}
                            disabled={!configuracion.notifVencimiento}
                        >
                            <option value="1">1 día de anticipación</option>
                            <option value="3">3 días de anticipación</option>
                            <option value="7">1 semana de anticipación</option>
                        </select>
                    </label>
                </div>
            </div>
            
            <div className="historial-notificaciones">
                <h3>Historial de Notificaciones</h3>
                
                {notificaciones.length === 0 ? (
                    <p>No hay notificaciones para mostrar</p>
                ) : (
                    <ListGroup>
                        {notificaciones.map(notif => (
                            <ListGroup.Item 
                                key={notif.id}
                                className={!notif.leida ? "no-leida" : ""}
                                onClick={() => marcarComoLeida(notif.id)}
                            >
                                <div className="notificacion-header">
                                    <strong>{notif.asunto}</strong>
                                    <Badge bg="secondary" className="fecha-notificacion">
                                        {new Date(notif.fecha).toLocaleDateString()}
                                    </Badge>
                                    {!notif.leida && <Badge bg="primary">Nueva</Badge>}
                                </div>
                                <div className="notificacion-mensaje">
                                    {notif.mensaje.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                                </div>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}
            </div>
        </div>
    );
};

export default Notificaciones;