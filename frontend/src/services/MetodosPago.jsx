import React, { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { Alert, Badge, Table } from 'react-bootstrap';
import '../vcss/MetodosPagos.css';

const MetodosPago = () => {
  const { user } = useAuten();
  const [metodosPago, setMetodosPago] = useState([]);
  const [cartera, setCartera] = useState(null);
  const [transacciones, setTransacciones] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [recargaMonto, setRecargaMonto] = useState('');
  const [formulario, setFormulario] = useState({
    ID: null,
    Tipo: 'tarjeta',
    Nombre: '',
    Numero: '',
    FechaVencimiento: '',
    CVV: '',
    Activo: true
  });

  // Cargar datos iniciales
  useEffect(() => {
    if (user) {
      // Cargar métodos de pago del usuario
      const metodosGuardados = JSON.parse(localStorage.getItem(`metodosPago_${user.id}`)) || [];
      setMetodosPago(metodosGuardados);

      // Cargar cartera del usuario
      const carteraGuardada = JSON.parse(localStorage.getItem(`cartera_${user.id}`)) || {
        saldo: 0,
        fechaCreacion: new Date().toISOString()
      };
      setCartera(carteraGuardada);

      // Cargar transacciones
      const transaccionesGuardadas = JSON.parse(localStorage.getItem(`transacciones_${user.id}`)) || [];
      setTransacciones(transaccionesGuardadas);
    }
  }, [user]);

  // Función para agregar notificación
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

  // Guardar método de pago
  const guardarMetodoPago = () => {
    try {
      if (!formulario.Nombre) {
        setError('El nombre es requerido');
        return;
      }

      if (formulario.Tipo === 'tarjeta' && (!formulario.Numero || !formulario.FechaVencimiento || !formulario.CVV)) {
        setError('Para tarjeta, todos los campos son requeridos');
        return;
      }

      const nuevosMetodos = [...metodosPago];
      let metodoActualizado;

      if (formulario.ID) {
        // Editar método existente
        const index = nuevosMetodos.findIndex(m => m.ID === formulario.ID);
        nuevosMetodos[index] = formulario;
        metodoActualizado = formulario;
        setSuccess('Método de pago actualizado correctamente');
      } else {
        // Crear nuevo método
        const nuevoID = metodosPago.length ? Math.max(...metodosPago.map(m => m.ID)) + 1 : 1;
        metodoActualizado = { ...formulario, ID: nuevoID };
        nuevosMetodos.push(metodoActualizado);
        setSuccess('Método de pago agregado correctamente');
      }

      localStorage.setItem(`metodosPago_${user.id}`, JSON.stringify(nuevosMetodos));
      setMetodosPago(nuevosMetodos);
      resetFormulario();

      // Notificar al usuario
      agregarNotificacion(
        user.id,
        `Método de pago ${formulario.ID ? 'actualizado' : 'agregado'}`,
        `Has ${formulario.ID ? 'actualizado' : 'agregado'} un método de pago (${formulario.Tipo})`
      );

      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Error al guardar el método de pago');
      console.error(error);
    }
  };

  // Eliminar método de pago
  const eliminarMetodoPago = (id) => {
    if (window.confirm('¿Estás seguro de eliminar este método de pago?')) {
      try {
        const nuevosMetodos = metodosPago.filter(m => m.ID !== id);
        localStorage.setItem(`metodosPago_${user.id}`, JSON.stringify(nuevosMetodos));
        setMetodosPago(nuevosMetodos);
        setSuccess('Método de pago eliminado correctamente');

        // Notificar al usuario
        agregarNotificacion(
          user.id,
          'Método de pago eliminado',
          'Has eliminado un método de pago de tu cuenta'
        );

        setTimeout(() => setSuccess(null), 3000);
      } catch (error) {
        setError('Error al eliminar el método de pago');
        console.error(error);
      }
    }
  };

  // Recargar cartera
  const recargarCartera = () => {
    try {
      const monto = parseFloat(recargaMonto);
      if (isNaN(monto) || monto <= 0) {
        setError('Ingrese un monto válido mayor a cero');
        return;
      }

      const nuevoSaldo = cartera.saldo + monto;
      const carteraActualizada = { ...cartera, saldo: nuevoSaldo };
      
      // Guardar cartera
      localStorage.setItem(`cartera_${user.id}`, JSON.stringify(carteraActualizada));
      setCartera(carteraActualizada);

      // Registrar transacción
      const nuevaTransaccion = {
        id: Date.now(),
        fecha: new Date().toISOString(),
        tipo: 'recarga',
        monto,
        saldoAnterior: cartera.saldo,
        saldoNuevo: nuevoSaldo,
        descripcion: `Recarga de saldo: $${monto.toFixed(2)}`
      };

      const nuevasTransacciones = [nuevaTransaccion, ...transacciones];
      localStorage.setItem(`transacciones_${user.id}`, JSON.stringify(nuevasTransacciones));
      setTransacciones(nuevasTransacciones);
      setRecargaMonto('');
      setSuccess(`Recarga exitosa de $${monto.toFixed(2)}`);

      // Notificar al usuario
      agregarNotificacion(
        user.id,
        'Recarga de saldo exitosa',
        `Has recargado $${monto.toFixed(2)} a tu cartera digital. Nuevo saldo: $${nuevoSaldo.toFixed(2)}`
      );

      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Error al procesar la recarga');
      console.error(error);
    }
  };

  // Resetear formulario
  const resetFormulario = () => {
    setFormulario({
      ID: null,
      Tipo: 'tarjeta',
      Nombre: '',
      Numero: '',
      FechaVencimiento: '',
      CVV: '',
      Activo: true
    });
  };

  // Formatear fecha
  const formatFecha = (fechaISO) => {
    return new Date(fechaISO).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="metodos-pago-container">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

      <h2>Métodos de Pago y Cartera Digital</h2>

      {/* Sección de Cartera Digital */}
      <div className="cartera-section">
        <h3>Cartera Digital</h3>
        <div className="saldo-display">
          <h4>Saldo disponible: <Badge bg="success">${cartera?.saldo?.toFixed(2) || '0.00'}</Badge></h4>
        </div>

        <div className="recarga-form">
          <label>
            Monto a recargar:
            <input
              type="number"
              value={recargaMonto}
              onChange={(e) => setRecargaMonto(e.target.value)}
              placeholder="Ej: 100.00"
              min="0.01"
              step="0.01"
            />
          </label>
          <button onClick={recargarCartera} className="btn-recargar">
            Recargar Saldo
          </button>
        </div>
      </div>

      {/* Sección de Métodos de Pago */}
      <div className="metodos-section">
        <h3>Mis Métodos de Pago</h3>

        <form className="metodo-form">
          <div className="form-row">
            <label>
              Tipo:
              <select
                value={formulario.Tipo}
                onChange={(e) => setFormulario({ ...formulario, Tipo: e.target.value })}
              >
                <option value="tarjeta">Tarjeta</option>
                <option value="efectivo">Efectivo</option>
              </select>
            </label>

            <label>
              Nombre:
              <input
                type="text"
                value={formulario.Nombre}
                onChange={(e) => setFormulario({ ...formulario, Nombre: e.target.value })}
                placeholder={formulario.Tipo === 'tarjeta' ? 'Nombre en la tarjeta' : 'Alias (ej: Efectivo)'}
                required
              />
            </label>
          </div>

          {formulario.Tipo === 'tarjeta' && (
            <div className="form-row">
              <label>
                Número:
                <input
                  type="text"
                  value={formulario.Numero}
                  onChange={(e) => setFormulario({ ...formulario, Numero: e.target.value })}
                  placeholder="1234 5678 9012 3456"
                  maxLength="16"
                />
              </label>

              <label>
                Fecha Vencimiento:
                <input
                  type="text"
                  value={formulario.FechaVencimiento}
                  onChange={(e) => setFormulario({ ...formulario, FechaVencimiento: e.target.value })}
                  placeholder="MM/AA"
                  maxLength="5"
                />
              </label>

              <label>
                CVV:
                <input
                  type="text"
                  value={formulario.CVV}
                  onChange={(e) => setFormulario({ ...formulario, CVV: e.target.value })}
                  placeholder="123"
                  maxLength="3"
                />
              </label>
            </div>
          )}

          <div className="form-actions">
            <button type="button" onClick={guardarMetodoPago} className="btn-guardar">
              {formulario.ID ? 'Actualizar' : 'Agregar'} Método
            </button>
            {formulario.ID && (
              <button type="button" onClick={resetFormulario} className="btn-cancelar">
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="metodos-list">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Nombre</th>
                <th>Detalles</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {metodosPago.map((metodo) => (
                <tr key={metodo.ID}>
                  <td>{metodo.Tipo === 'tarjeta' ? 'Tarjeta' : 'Efectivo'}</td>
                  <td>{metodo.Nombre}</td>
                  <td>
                    {metodo.Tipo === 'tarjeta' ? (
                      `**** **** **** ${metodo.Numero.slice(-4)} - Exp: ${metodo.FechaVencimiento}`
                    ) : (
                      'Efectivo'
                    )}
                  </td>
                  <td>
                    <Badge bg={metodo.Activo ? 'success' : 'secondary'}>
                      {metodo.Activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </td>
                  <td>
                    <button
                      onClick={() => setFormulario(metodo)}
                      className="btn-editar"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => eliminarMetodoPago(metodo.ID)}
                      className="btn-eliminar"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {metodosPago.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">No tienes métodos de pago registrados</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Sección de Historial de Transacciones */}
      <div className="transacciones-section">
        <h3>Historial de Transacciones</h3>
        
        <div className="transacciones-list">
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Monto</th>
                <th>Saldo</th>
                <th>Descripción</th>
              </tr>
            </thead>
            <tbody>
              {transacciones.map((trans) => (
                <tr key={trans.id}>
                  <td>{formatFecha(trans.fecha)}</td>
                  <td>
                    <Badge bg={trans.tipo === 'recarga' ? 'success' : 'primary'}>
                      {trans.tipo === 'recarga' ? 'Recarga' : 'Pago'}
                    </Badge>
                  </td>
                  <td className={trans.tipo === 'recarga' ? 'text-success' : 'text-danger'}>
                    {trans.tipo === 'recarga' ? '+' : '-'}${trans.monto.toFixed(2)}
                  </td>
                  <td>${trans.saldoNuevo.toFixed(2)}</td>
                  <td>{trans.descripcion}</td>
                </tr>
              ))}
              {transacciones.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">No hay transacciones registradas</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default MetodosPago;