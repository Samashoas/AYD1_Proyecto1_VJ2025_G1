import React, { useEffect, useState } from 'react';
import '../vcss/Esupscripciones.css';
import { useAuten } from '../components/FuncSistemas/Auten';
import { Alert, Badge } from 'react-bootstrap';

const initData = () => {
  const usuarios = JSON.parse(localStorage.getItem('users')) || [];
  const usuariosActualizados = usuarios.map(usuario => ({
    ...usuario,
    suscripciones: usuario.suscripciones ? usuario.suscripciones.map(s => typeof s === 'object' ? s.ID : s) : []
  }));
  localStorage.setItem('users', JSON.stringify(usuariosActualizados));
};

const Esuscripciones = () => {
  const { user } = useAuten();
  const [servicios, setServicios] = useState([]);
  const [tiposServicios, setTiposServicios] = useState([]);
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const [metodoPago, setMetodoPago] = useState('cartera'); // 'cartera' o ID del método de pago
  const [metodosPagoUsuario, setMetodosPagoUsuario] = useState([]);
  const [saldoCartera, setSaldoCartera] = useState(0);

  useEffect(() => {
    initData();
    try {
      const storedServicios = JSON.parse(localStorage.getItem("servicios")) || [];
      const storedTipos = JSON.parse(localStorage.getItem("tiposServicios")) || [];
      setServicios(storedServicios);
      setTiposServicios(storedTipos);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Error al cargar los datos de servicios');
    }
  }, []);

  // Cargar métodos de pago y saldo del usuario cuando cambia
  useEffect(() => {
    if (user) {
      // Cargar métodos de pago del usuario
      const metodosGuardados = JSON.parse(localStorage.getItem(`metodosPago_${user.id}`)) || [];
      setMetodosPagoUsuario(metodosGuardados);

      // Cargar cartera del usuario
      const carteraGuardada = JSON.parse(localStorage.getItem(`cartera_${user.id}`)) || {
        saldo: 0,
        fechaCreacion: new Date().toISOString()
      };
      setSaldoCartera(carteraGuardada.saldo);
    }
  }, [user]);

  const agregarNotificacion = (userId, asunto, mensaje) => {
    const notificaciones = JSON.parse(localStorage.getItem(`notificaciones_${userId}`)) || [];
    const nuevaNotificacion = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      asunto,
      mensaje,
      leida: false
    };
    localStorage.setItem(`notificaciones_${userId}`, JSON.stringify([...notificaciones, nuevaNotificacion]));
  };

  const obtenerTipoServicio = (idTipo) => {
    const tipo = tiposServicios.find(t => t.ID === idTipo);
    return tipo?.Nombre || "Desconocido";
  };

  const serviciosFiltrados = servicios.filter((servicio) => {
    const tipoMatch = !filtroTipo || servicio.ID_TServicio.toString() === filtroTipo;
    const nombreMatch = !filtroNombre || 
      servicio.Nombre.toLowerCase().includes(filtroNombre.toLowerCase());
    return tipoMatch && nombreMatch;
  });

  const calcularFechaVencimiento = () => {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() + 1);
    return fecha.toISOString().split('T')[0];
  };

  const procesarPago = (monto) => {
    if (metodoPago === 'cartera') {
      // Pago con cartera digital
      if (saldoCartera < monto) {
        setError('Saldo insuficiente en tu cartera digital');
        return false;
      }

      // Actualizar saldo
      const nuevoSaldo = saldoCartera - monto;
      const carteraActualizada = { 
        saldo: nuevoSaldo,
        fechaCreacion: new Date().toISOString()
      };
      
      localStorage.setItem(`cartera_${user.id}`, JSON.stringify(carteraActualizada));
      setSaldoCartera(nuevoSaldo);

      // Registrar transacción
      const transacciones = JSON.parse(localStorage.getItem(`transacciones_${user.id}`)) || [];
      const nuevaTransaccion = {
        id: Date.now(),
        fecha: new Date().toISOString(),
        tipo: 'pago',
        monto,
        saldoAnterior: saldoCartera,
        saldoNuevo: nuevoSaldo,
        descripcion: `Pago por suscripción: $${monto.toFixed(2)}`
      };

      localStorage.setItem(`transacciones_${user.id}`, JSON.stringify([...transacciones, nuevaTransaccion]));
      return true;
    } else {
      // Pago con método de pago registrado (simulado)
      const metodo = metodosPagoUsuario.find(m => m.ID.toString() === metodoPago);
      if (!metodo) {
        setError('Método de pago no válido');
        return false;
      }
      
      // En una aplicación real, aquí se haría la conexión con la pasarela de pagos
      // Simulamos que el pago fue exitoso
      return true;
    }
  };

  const handleSuscribirse = () => {
    if (!user) {
      setError("Debes iniciar sesión para suscribirte");
      return;
    }

    if (!servicioSeleccionado) {
      setError("Selecciona un servicio para suscribirte");
      return;
    }

    try {
      const suscripciones = JSON.parse(localStorage.getItem("suscripciones")) || [];
      
      // Verificar si ya existe una suscripción activa
      const suscripcionExistente = suscripciones.find(s => 
        s.ID_USUARIO === user.id && 
        s.ID_SERVICIO === servicioSeleccionado.ID && 
        s.Estado === "Activa"
      );

      if (suscripcionExistente) {
        setError(`Ya tienes una suscripción activa a ${servicioSeleccionado.Nombre}`);
        return;
      }

      // Procesar el pago
      const pagoExitoso = procesarPago(servicioSeleccionado.Precio);
      if (!pagoExitoso) return;

      // Crear nueva suscripción
      const nuevaSuscripcion = {
        ID: suscripciones.length ? Math.max(...suscripciones.map(s => s.ID)) + 1 : 1,
        Estado: "Activa",
        Fecha_Inicio: new Date().toISOString().split('T')[0],
        Fecha_venc: calcularFechaVencimiento(),
        ID_USUARIO: user.id,
        ID_SERVICIO: servicioSeleccionado.ID,
        ID_METODO: metodoPago === 'cartera' ? 'cartera' : metodoPago,
      };

      // Guardar suscripción
      localStorage.setItem("suscripciones", JSON.stringify([...suscripciones, nuevaSuscripcion]));

      // Actualizar usuario
      const usuarios = JSON.parse(localStorage.getItem('users')) || [];
      const usuarioIndex = usuarios.findIndex(u => u.id === user.id);
      
      if (usuarioIndex !== -1) {
        const usuarioActualizado = { 
          ...usuarios[usuarioIndex],
          suscripciones: [
            ...(usuarios[usuarioIndex].suscripciones || []),
            nuevaSuscripcion.ID
          ]
        };
        usuarios[usuarioIndex] = usuarioActualizado;
        localStorage.setItem('users', JSON.stringify(usuarios));
      }

      // Notificación
      const asunto = `Nueva suscripción a ${servicioSeleccionado.Nombre}`;
      const mensaje = `Te has suscrito exitosamente a ${servicioSeleccionado.Nombre} (${servicioSeleccionado.Plan}).\n\n` +
        `Fecha de inicio: ${new Date(nuevaSuscripcion.Fecha_Inicio).toLocaleDateString()}\n` +
        `Fecha de vencimiento: ${new Date(nuevaSuscripcion.Fecha_venc).toLocaleDateString()}\n` +
        `Método de pago: ${metodoPago === 'cartera' ? 'Cartera digital' : 'Tarjeta terminada en ' + metodosPagoUsuario.find(m => m.ID.toString() === metodoPago)?.Numero?.slice(-4)}\n\n` +
        `¡Disfruta de tu suscripción!`;
      
      agregarNotificacion(user.id, asunto, mensaje);

      setSuccess(`¡Te has suscrito exitosamente a ${servicioSeleccionado.Nombre}!`);
      setTimeout(() => setSuccess(null), 3000);
      setServicioSeleccionado(null);
    } catch (error) {
      console.error('Error al suscribirse:', error);
      setError("Error al procesar la suscripción");
    }
  };

  const obtenerNombreMetodoPago = (id) => {
    if (id === 'cartera') return 'Cartera digital';
    const metodo = metodosPagoUsuario.find(m => m.ID.toString() === id);
    if (!metodo) return 'Método desconocido';
    return `${metodo.Tipo === 'tarjeta' ? 'Tarjeta' : 'Efectivo'} - ${metodo.Nombre} ${metodo.Numero ? `(****${metodo.Numero.slice(-4)})` : ''}`;
  };

  return (
    <div className="suscripciones-container">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}
      
      <div className="suscripciones-header">
        <h2>Explorar y Suscribirse a Servicios</h2>
        {user && (
          <div className="saldo-cartera">
            <Badge bg="info">Saldo disponible: ${saldoCartera.toFixed(2)}</Badge>
          </div>
        )}
      </div>

      <div className="filtros">
        <label>
          Buscar por nombre:
          <input
            type="text"
            value={filtroNombre}
            onChange={(e) => setFiltroNombre(e.target.value)}
            placeholder="Nombre del servicio"
          />
        </label>

        <label>
          Filtrar por categoría:
          <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
            <option value="">Todas las categorías</option>
            {tiposServicios.map((tipo) => (
              <option key={tipo.ID} value={tipo.ID}>{tipo.Nombre}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="servicios-disponibles">
        <h3>Servicios Disponibles</h3>
        <div className="servicios-grid">
          {serviciosFiltrados.map((servicio) => (
            <div 
              key={servicio.ID} 
              className={`servicio-card ${servicioSeleccionado?.ID === servicio.ID ? 'selected' : ''}`}
              onClick={() => {
                if (!user) {
                  setError("Debes iniciar sesión para suscribirte");
                  return;
                }
                setServicioSeleccionado(servicio);
              }}
            >
              <h4>{servicio.Nombre}</h4>
              <p><strong>Plan:</strong> {servicio.Plan}</p>
              <p><strong>Precio:</strong> ${servicio.Precio}/mes</p>
              <p><strong>Categoría:</strong> {obtenerTipoServicio(servicio.ID_TServicio)}</p>
              <p>{servicio.Descripcion}</p>
              {!user && (
                <div className="login-required-overlay">
                  Inicia sesión para suscribirte
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {servicioSeleccionado && (
        <div className="formulario-suscripcion">
          <h3>Suscribirse a {servicioSeleccionado.Nombre}</h3>
          
          <div className="detalles-servicio">
            <p><strong>Plan seleccionado:</strong> {servicioSeleccionado.Plan}</p>
            <p><strong>Precio mensual:</strong> ${servicioSeleccionado.Precio}</p>
            <p><strong>Fecha de inicio:</strong> {new Date().toLocaleDateString()}</p>
            <p><strong>Fecha de vencimiento:</strong> {new Date(calcularFechaVencimiento()).toLocaleDateString()}</p>
          </div>

          <div className="metodo-pago">
            <h4>Método de pago</h4>
            
            <label>
              <input
                type="radio"
                value="cartera"
                checked={metodoPago === 'cartera'}
                onChange={() => setMetodoPago('cartera')}
              />
              Cartera digital (Saldo disponible: ${saldoCartera.toFixed(2)})
            </label>
            
            {metodosPagoUsuario.map(metodo => (
              <label key={metodo.ID}>
                <input
                  type="radio"
                  value={metodo.ID}
                  checked={metodoPago === metodo.ID.toString()}
                  onChange={() => setMetodoPago(metodo.ID.toString())}
                />
                {metodo.Tipo === 'tarjeta' ? 
                  `Tarjeta ${metodo.Nombre} (****${metodo.Numero.slice(-4)})` : 
                  `Efectivo (${metodo.Nombre})`}
              </label>
            ))}
            
            {metodosPagoUsuario.length === 0 && (
              <p className="text-muted">
                No tienes métodos de pago registrados. 
                <a href="/metodos-pago" style={{marginLeft: '5px'}}>Agregar método de pago</a>
              </p>
            )}
          </div>

          <button 
            className="btn-suscribirse"
            onClick={handleSuscribirse}
            disabled={metodoPago !== 'cartera' && metodosPagoUsuario.length === 0}
          >
            Confirmar Suscripción
          </button>
        </div>
      )}
    </div>
  );
};

export default Esuscripciones;