import React, { useEffect, useState } from 'react';
import '../vcss/supscripciones.css';
import { useAuten } from '../components/FuncSistemas/Auten';
import { Alert, Badge } from 'react-bootstrap';

const initData = () => {
  // Inicializar tipos de servicios
  if (!localStorage.getItem("tiposServicios")) {
    const tipos = [
      { ID: 1, Nombre: "Streaming", Descripcion: "Plataformas de video" },
      { ID: 2, Nombre: "Almacenamiento", Descripcion: "Nube y backups" },
      { ID: 3, Nombre: "Gaming", Descripcion: "Juegos en línea" },
      { ID: 4, Nombre: "Música", Descripcion: "Plataformas de streaming musical" },
      { ID: 5, Nombre: "Software", Descripcion: "Aplicaciones y herramientas digitales" },
      { ID: 6, Nombre: "Educación", Descripcion: "Plataformas educativas en línea" },
      { ID: 7, Nombre: "Productividad", Descripcion: "Herramientas de organización y trabajo" },
      { ID: 8, Nombre: "VPN", Descripcion: "Servicios de red privada virtual" }
    ];
    localStorage.setItem("tiposServicios", JSON.stringify(tipos));
  }

  // Inicializar servicios
  if (!localStorage.getItem("servicios")) {
    const servicios = [
      {
        ID: 1,
        Nombre: "Netflix",
        Plan: "Premium",
        Precio: 15.99,
        ID_TServicio: 1,
        Descripcion: "Streaming de películas y series"
      },
      {
        ID: 2,
        Nombre: "Google Drive",
        Plan: "200GB",
        Precio: 2.99,
        ID_TServicio: 2,
        Descripcion: "Almacenamiento en la nube"
      }
    ];
    localStorage.setItem("servicios", JSON.stringify(servicios));
  }

  // Inicializar métodos de pago para usuarios de prueba
  const usuarios = JSON.parse(localStorage.getItem('users')) || [];
  usuarios.forEach(usuario => {
    if (!localStorage.getItem(`metodosPago_${usuario.id}`)) {
      const metodosPago = [
        {
          ID: 1,
          Tipo: 'tarjeta',
          Nombre: 'Visa',
          Numero: '4111111111111111',
          FechaVencimiento: '12/25',
          CVV: '123'
        },
        {
          ID: 2,
          Tipo: 'tarjeta',
          Nombre: 'Mastercard',
          Numero: '5555555555554444',
          FechaVencimiento: '06/24',
          CVV: '456'
        }
      ];
      localStorage.setItem(`metodosPago_${usuario.id}`, JSON.stringify(metodosPago));
    }

    if (!localStorage.getItem(`cartera_${usuario.id}`)) {
      const cartera = {
        saldo: 100.00, // Saldo inicial para pruebas
        fechaCreacion: new Date().toISOString()
      };
      localStorage.setItem(`cartera_${usuario.id}`, JSON.stringify(cartera));
    }
  });

  // Inicializar suscripciones
  if (!localStorage.getItem("suscripciones")) {
    const suscripciones = [
      {
        ID: 1,
        Estado: "Activa",
        Fecha_Inicio: "2025-06-01",
        Fecha_venc: "2025-07-01",
        ID_USUARIO: 1,
        ID_SERVICIO: 1,
        ID_METODO: 'cartera',
      },
      {
        ID: 2,
        Estado: "Vencida",
        Fecha_Inicio: "2025-04-01",
        Fecha_venc: "2025-05-01",
        ID_USUARIO: 2,
        ID_SERVICIO: 2,
        ID_METODO: 1,
      },
    ];
    localStorage.setItem("suscripciones", JSON.stringify(suscripciones));
  }

  // Inicializar suscripciones en usuarios
  const usuariosActualizados = usuarios.map(usuario => ({
    ...usuario,
    suscripciones: usuario.suscripciones || []
  }));
  localStorage.setItem('users', JSON.stringify(usuariosActualizados));
};

const Suscripciones = () => {
  const { user } = useAuten();
  const [suscripciones, setSuscripciones] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [tiposServicios, setTiposServicios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [metodosPagoUsuario, setMetodosPagoUsuario] = useState([]);
  const [saldoCartera, setSaldoCartera] = useState(0);

  const [formulario, setFormulario] = useState({
    ID: null,
    Estado: '',
    Fecha_Inicio: '',
    Fecha_venc: '',
    ID_USUARIO: '',
    ID_SERVICIO: '',
    ID_METODO: 'cartera', // Cambiado para usar 'cartera' por defecto
  });

  // Cargar métodos de pago y saldo del usuario seleccionado
  useEffect(() => {
    if (formulario.ID_USUARIO) {
      const metodosGuardados = JSON.parse(localStorage.getItem(`metodosPago_${formulario.ID_USUARIO}`)) || [];
      setMetodosPagoUsuario(metodosGuardados);

      const carteraGuardada = JSON.parse(localStorage.getItem(`cartera_${formulario.ID_USUARIO}`)) || {
        saldo: 0,
        fechaCreacion: new Date().toISOString()
      };
      setSaldoCartera(carteraGuardada.saldo);
    }
  }, [formulario.ID_USUARIO]);

  // Función para agregar notificación al usuario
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

  const loadUsers = () => {
    try {
      const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
      setUsuarios(storedUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Error al cargar los usuarios');
    }
  };

  useEffect(() => {
    initData();
    setSuscripciones(JSON.parse(localStorage.getItem("suscripciones")) || []);
    setServicios(JSON.parse(localStorage.getItem("servicios")) || []);
    setTiposServicios(JSON.parse(localStorage.getItem("tiposServicios")) || []);
    loadUsers();
  }, [user]);

  const obtenerTipoServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    if (!servicio) return "Desconocido";
    
    const tipo = tiposServicios.find(t => t.ID === servicio.ID_TServicio);
    return tipo?.Nombre || "Desconocido";
  };

  const obtenerNombreServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    return servicio ? `${servicio.Nombre} (${servicio.Plan})` : idServicio;
  };

  const obtenerNombreUsuario = (idUsuario) => {
    const usuario = usuarios.find(u => u.id === idUsuario);
    return usuario ? `${usuario.name} (${usuario.email})` : idUsuario;
  };

  const obtenerMetodoPago = (idMetodo) => {
    if (idMetodo === 'cartera') return "Cartera digital";
    
    const metodo = metodosPagoUsuario.find(m => m.ID.toString() === idMetodo.toString());
    if (!metodo) return "Desconocido";
    
    return metodo.Tipo === 'tarjeta' ? 
      `Tarjeta ${metodo.Nombre} (****${metodo.Numero?.slice(-4) || '****'})` : 
      `Efectivo (${metodo.Nombre})`;
  };

  const procesarPago = (monto, idUsuario) => {
    if (formulario.ID_METODO === 'cartera') {
      // Pago con cartera digital
      if (saldoCartera < monto) {
        setError('Saldo insuficiente en la cartera digital del usuario');
        return false;
      }

      // Actualizar saldo
      const nuevoSaldo = saldoCartera - monto;
      const carteraActualizada = { 
        saldo: nuevoSaldo,
        fechaCreacion: new Date().toISOString()
      };
      
      localStorage.setItem(`cartera_${idUsuario}`, JSON.stringify(carteraActualizada));
      setSaldoCartera(nuevoSaldo);

      // Registrar transacción
      const transacciones = JSON.parse(localStorage.getItem(`transacciones_${idUsuario}`)) || [];
      const nuevaTransaccion = {
        id: Date.now(),
        fecha: new Date().toISOString(),
        tipo: 'pago',
        monto,
        saldoAnterior: saldoCartera,
        saldoNuevo: nuevoSaldo,
        descripcion: `Pago por suscripción: $${monto.toFixed(2)}`
      };

      localStorage.setItem(`transacciones_${idUsuario}`, JSON.stringify([...transacciones, nuevaTransaccion]));
      return true;
    } else {
      // Pago con método de pago registrado (simulado)
      const metodo = metodosPagoUsuario.find(m => m.ID.toString() === formulario.ID_METODO.toString());
      if (!metodo) {
        setError('Método de pago no válido');
        return false;
      }
      
      // En una aplicación real, aquí se haría la conexión con la pasarela de pagos
      // Simulamos que el pago fue exitoso
      return true;
    }
  };

  const actualizarSuscripcionesUsuario = (suscripcion) => {
    const usuariosActuales = JSON.parse(localStorage.getItem('users')) || [];
    const usuarioIndex = usuariosActuales.findIndex(u => u.id === suscripcion.ID_USUARIO);
    
    if (usuarioIndex !== -1) {
      const usuarioActualizado = { ...usuariosActuales[usuarioIndex] };
      
      if (!usuarioActualizado.suscripciones) {
        usuarioActualizado.suscripciones = [];
      }
      
      const suscripcionIndex = usuarioActualizado.suscripciones.findIndex(s => s.ID === suscripcion.ID);
      
      if (suscripcionIndex !== -1) {
        usuarioActualizado.suscripciones[suscripcionIndex] = suscripcion;
      } else {
        usuarioActualizado.suscripciones.push(suscripcion);
      }
      
      usuariosActuales[usuarioIndex] = usuarioActualizado;
      localStorage.setItem('users', JSON.stringify(usuariosActuales));
      setUsuarios(usuariosActuales);
    }
  };

  const handleGuardar = () => {
    try {
      const servicioSeleccionado = servicios.find(s => s.ID === formulario.ID_SERVICIO);
      if (!servicioSeleccionado) {
        setError("Servicio no encontrado");
        return;
      }

      // Si es una suscripción nueva o se está activando, procesar el pago
      if ((!formulario.ID || formulario.Estado === "Activa") && formulario.Estado !== "Cancelada") {
        const pagoExitoso = procesarPago(servicioSeleccionado.Precio, formulario.ID_USUARIO);
        if (!pagoExitoso) return;
      }

      const nuevasSuscripciones = [...suscripciones];
      let suscripcionActualizada;
      let accion = "";
      
      if (formulario.ID) {
        const index = nuevasSuscripciones.findIndex(s => s.ID === formulario.ID);
        const suscripcionAnterior = nuevasSuscripciones[index];
        nuevasSuscripciones[index] = formulario;
        suscripcionActualizada = formulario;
        accion = "actualizada";
        
        // Notificar al usuario si el estado cambió
        if (suscripcionAnterior.Estado !== formulario.Estado) {
          const servicio = obtenerNombreServicio(formulario.ID_SERVICIO);
          const asunto = `Estado de suscripción cambiado a ${formulario.Estado}`;
          const mensaje = `Tu suscripción a ${servicio} ha cambiado de estado de "${suscripcionAnterior.Estado}" a "${formulario.Estado}".\n\n` +
            `Fecha de inicio: ${new Date(formulario.Fecha_Inicio).toLocaleDateString()}\n` +
            `Fecha de vencimiento: ${new Date(formulario.Fecha_venc).toLocaleDateString()}\n` +
            `Método de pago: ${obtenerMetodoPago(formulario.ID_METODO)}`;
          
          agregarNotificacion(formulario.ID_USUARIO, asunto, mensaje);
        }
      } else {
        const nuevoID = suscripciones.length ? Math.max(...suscripciones.map(s => s.ID)) + 1 : 1;
        suscripcionActualizada = { ...formulario, ID: nuevoID };
        nuevasSuscripciones.push(suscripcionActualizada);
        accion = "creada";
        
        // Notificar al usuario sobre la nueva suscripción
        const servicio = obtenerNombreServicio(formulario.ID_SERVICIO);
        const asunto = `Nueva suscripción a ${servicio}`;
        const mensaje = `Se ha creado una nueva suscripción a ${servicio}.\n\n` +
          `Estado: ${formulario.Estado}\n` +
          `Fecha de inicio: ${new Date(formulario.Fecha_Inicio).toLocaleDateString()}\n` +
          `Fecha de vencimiento: ${new Date(formulario.Fecha_venc).toLocaleDateString()}\n` +
          `Método de pago: ${obtenerMetodoPago(formulario.ID_METODO)}\n` +
          `Precio: $${servicioSeleccionado.Precio.toFixed(2)}`;
        
        agregarNotificacion(formulario.ID_USUARIO, asunto, mensaje);
      }
      
      localStorage.setItem("suscripciones", JSON.stringify(nuevasSuscripciones));
      setSuscripciones(nuevasSuscripciones);
      actualizarSuscripcionesUsuario(suscripcionActualizada);
      
      setSuccess(`Suscripción ${accion} correctamente`);
      setTimeout(() => setSuccess(null), 3000);
      resetFormulario();
    } catch (error) {
      setError("Error al guardar la suscripción");
      console.error(error);
    }
  };

  const handleEditar = (s) => {
    setFormulario(s);
  };

  const handleEliminar = (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta suscripción?")) {
      try {
        const suscripcionAEliminar = suscripciones.find(s => s.ID === id);
        const nuevasSuscripciones = suscripciones.filter(s => s.ID !== id);
        
        localStorage.setItem("suscripciones", JSON.stringify(nuevasSuscripciones));
        setSuscripciones(nuevasSuscripciones);
        
        if (suscripcionAEliminar) {
          const usuariosActuales = JSON.parse(localStorage.getItem('users')) || [];
          const usuarioIndex = usuariosActuales.findIndex(u => u.id === suscripcionAEliminar.ID_USUARIO);
          
          if (usuarioIndex !== -1) {
            const usuarioActualizado = { ...usuariosActuales[usuarioIndex] };
            
            if (usuarioActualizado.suscripciones) {
              usuarioActualizado.suscripciones = usuarioActualizado.suscripciones.filter(
                s => s.ID !== id
              );
              
              usuariosActuales[usuarioIndex] = usuarioActualizado;
              localStorage.setItem('users', JSON.stringify(usuariosActuales));
              setUsuarios(usuariosActuales);
            }
          }
          
          // Notificar al usuario sobre la eliminación
          const servicio = obtenerNombreServicio(suscripcionAEliminar.ID_SERVICIO);
          const asunto = `Suscripción cancelada: ${servicio}`;
          const mensaje = `Tu suscripción a ${servicio} ha sido cancelada.\n\n` +
            `Fecha de cancelación: ${new Date().toLocaleDateString()}\n` +
            `Si esto fue un error, por favor contacta al soporte técnico.`;
          
          agregarNotificacion(suscripcionAEliminar.ID_USUARIO, asunto, mensaje);
        }
        
        setSuccess("Suscripción eliminada correctamente");
        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        setError("Error al eliminar la suscripción");
        console.error(error);
      }
    }
  };

  const resetFormulario = () => {
    setFormulario({
      ID: null,
      Estado: '',
      Fecha_Inicio: '',
      Fecha_venc: '',
      ID_USUARIO: '',
      ID_SERVICIO: '',
      ID_METODO: 'cartera',
    });
    setMetodosPagoUsuario([]);
    setSaldoCartera(0);
  };

  const suscripcionesFiltradas = suscripciones.filter((s) => {
    const tipoServicio = obtenerTipoServicio(s.ID_SERVICIO);
    const fechaMatch = filtroFecha ? s.Fecha_venc.startsWith(filtroFecha) : true;
    return (
      (!filtroEstado || s.Estado === filtroEstado) &&
      (!filtroTipo || tipoServicio === filtroTipo) &&
      fechaMatch
    );
  });

  return (
    <div className="suscripciones-container">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}
      
      <div className="suscripciones-header">
        <h2>Gestión de Suscripciones</h2>
      </div>

      <div className="filtros">
        <label>
          Estado:
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
            <option value="">Todos</option>
            <option value="Activa">Activa</option>
            <option value="Cancelada">Cancelada</option>
            <option value="Vencida">Vencida</option>
          </select>
        </label>

        <label>
          Tipo de servicio:
          <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
            <option value="">Todos</option>
            {tiposServicios.map((t) => (
              <option key={t.ID} value={t.Nombre}>{t.Nombre}</option>
            ))}
          </select>
        </label>

        <label>
          Fecha vencimiento:
          <input
            type="month"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
          />
        </label>
      </div>

      <table className="table-suscripciones">
        <thead>
          <tr>
            <th>ID</th>
            <th>Estado</th>
            <th>Inicio</th>
            <th>Vencimiento</th>
            <th>Usuario</th>
            <th>Servicio</th>
            <th>Tipo Servicio</th>
            <th>Método Pago</th>
            {user && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {suscripcionesFiltradas.map((s) => (
            <tr key={s.ID}>
              <td>{s.ID}</td>
              <td>
                <Badge bg={
                  s.Estado === 'Activa' ? 'success' : 
                  s.Estado === 'Vencida' ? 'warning' : 'secondary'
                }>
                  {s.Estado}
                </Badge>
              </td>
              <td>{s.Fecha_Inicio}</td>
              <td>{s.Fecha_venc}</td>
              <td>{obtenerNombreUsuario(s.ID_USUARIO)}</td>
              <td>
                {servicios.find(serv => serv.ID === s.ID_SERVICIO)?.Nombre || s.ID_SERVICIO}
              </td>
              <td>{obtenerTipoServicio(s.ID_SERVICIO)}</td>
              <td>{obtenerMetodoPago(s.ID_METODO)}</td>
              {user && (
                <td>
                  <button className="btn-editar" onClick={() => handleEditar(s)}>
                    Editar
                  </button>
                  <button className="btn-eliminar" onClick={() => handleEliminar(s.ID)}>
                    Eliminar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {user && (
        <>
          <h3 style={{ marginTop: '30px' }}>
            {formulario.ID ? "Editar Suscripción" : "Crear Nueva Suscripción"}
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGuardar();
            }}
            className="formulario"
          >
            <label>
              Estado:
              <select
                value={formulario.Estado}
                onChange={(e) => setFormulario({ ...formulario, Estado: e.target.value })}
                required
              >
                <option value="">Seleccione</option>
                <option value="Activa">Activa</option>
                <option value="Cancelada">Cancelada</option>
                <option value="Vencida">Vencida</option>
              </select>
            </label>

            <label>
              Fecha Inicio:
              <input
                type="date"
                value={formulario.Fecha_Inicio}
                onChange={(e) => setFormulario({ ...formulario, Fecha_Inicio: e.target.value })}
                required
              />
            </label>

            <label>
              Fecha Vencimiento:
              <input
                type="date"
                value={formulario.Fecha_venc}
                onChange={(e) => setFormulario({ ...formulario, Fecha_venc: e.target.value })}
                required
              />
            </label>

            <label>
              Usuario:
              <select
                value={formulario.ID_USUARIO}
                onChange={(e) => setFormulario({ ...formulario, ID_USUARIO: parseInt(e.target.value) })}
                required
              >
                <option value="">Seleccione un usuario</option>
                {usuarios.map((usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.name} ({usuario.email})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Servicio:
              <select
                value={formulario.ID_SERVICIO}
                onChange={(e) => setFormulario({ ...formulario, ID_SERVICIO: parseInt(e.target.value) })}
                required
              >
                <option value="">Seleccione</option>
                {servicios.map((s) => {
                  const tipoServicio = tiposServicios.find(t => t.ID === s.ID_TServicio);
                  return (
                    <option key={s.ID} value={s.ID}>
                      {s.Nombre || s.Plan} - {tipoServicio?.Nombre || 'Sin tipo'} - ${s.Precio} ({s.Plan})
                    </option>
                  );
                })}
              </select>
            </label>

            {formulario.ID_USUARIO && (
              <div className="metodo-pago-section">
                <label>
                  Método de pago:
                  <div className="metodo-pago-options">
                    <label>
                      <input
                        type="radio"
                        name="metodoPago"
                        value="cartera"
                        checked={formulario.ID_METODO === 'cartera'}
                        onChange={() => setFormulario({ ...formulario, ID_METODO: 'cartera' })}
                      />
                      Cartera digital (Saldo: ${saldoCartera.toFixed(2)})
                    </label>
                    
                    {metodosPagoUsuario.map(metodo => (
                      <label key={metodo.ID}>
                        <input
                          type="radio"
                          name="metodoPago"
                          value={metodo.ID}
                          checked={formulario.ID_METODO === metodo.ID.toString()}
                          onChange={() => setFormulario({ ...formulario, ID_METODO: metodo.ID.toString() })}
                        />
                        {metodo.Tipo === 'tarjeta' ? 
                          `Tarjeta ${metodo.Nombre} (****${metodo.Numero?.slice(-4) || '****'})` : 
                          `Efectivo (${metodo.Nombre})`}
                      </label>
                    ))}
                  </div>
                </label>
              </div>
            )}

            <button type="submit" className="nuevo-btn" style={{ marginTop: '10px' }}>
              {formulario.ID ? "Actualizar" : "Guardar"}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default Suscripciones;