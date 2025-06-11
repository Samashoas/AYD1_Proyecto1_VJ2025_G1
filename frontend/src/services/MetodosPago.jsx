import React, { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Table, Button, Modal, Form, Spinner } from 'react-bootstrap';
import axios from 'axios';
import '../vcss/MetodosPagos.css';

const API_URL = 'http://127.0.0.1:5000';

const MetodosPago = () => {
  const { user, logout } = useAuten();
  const navigate = useNavigate();
  const [metodosPago, setMetodosPago] = useState([]);
  const [cartera, setCartera] = useState(null);
  const [historialRecargas, setHistorialRecargas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Estados para modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  
  // Estados para formularios
  const [recargaMonto, setRecargaMonto] = useState('');
  const [metodoRecarga, setMetodoRecarga] = useState('');
  const [formularioTarjeta, setFormularioTarjeta] = useState({
    propietario: '',
    numero_tarjeta: '',
    tipo_tarjeta: 'V',
    ccv: '',
    fecha_expiracion: ''
  });

  useEffect(() => {
    if (user) {
      loadAllData();
    }
  }, [user]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadCartera(),
        loadMetodosPago(),
        loadHistorialRecargas()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const loadCartera = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/wallet`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setCartera(response.data.wallet);
    } catch (error) {
      console.error('Error loading wallet:', error);
      throw error;
    }
  };

  const loadMetodosPago = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/payment-methods`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMetodosPago(response.data.metodos_pago);
    } catch (error) {
      console.error('Error loading payment methods:', error);
      throw error;
    }
  };

  const loadHistorialRecargas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/wallet/recharge-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setHistorialRecargas(response.data.historial);
    } catch (error) {
      console.error('Error loading recharge history:', error);
      throw error;
    }
  };

  const handleAgregarTarjeta = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/user/payment-methods`, formularioTarjeta, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setSuccess('Tarjeta agregada exitosamente');
      setShowAddModal(false);
      resetFormulario();
      await loadMetodosPago();
    } catch (error) {
      console.error('Error adding payment method:', error);
      setError(error.response?.data?.error || 'Error al agregar método de pago');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarMetodo = async (metodoId) => {
    if (!window.confirm('¿Estás seguro de eliminar este método de pago?')) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/user/payment-methods/${metodoId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setSuccess('Método de pago eliminado exitosamente');
      await loadMetodosPago();
    } catch (error) {
      console.error('Error deleting payment method:', error);
      setError(error.response?.data?.error || 'Error al eliminar método de pago');
    } finally {
      setLoading(false);
    }
  };

  const handleRecargarCartera = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const monto = parseFloat(recargaMonto);
    if (isNaN(monto) || monto <= 0) {
      setError('Ingrese un monto válido mayor a cero');
      return;
    }

    if (!metodoRecarga) {
      setError('Seleccione un método de pago para la recarga');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/user/wallet/recharge`, {
        monto: monto,
        id_metodo_pago: parseInt(metodoRecarga)
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setSuccess(`Recarga exitosa: $${monto.toFixed(2)}`);
      setShowRechargeModal(false);
      setRecargaMonto('');
      setMetodoRecarga('');
      
      await Promise.all([loadCartera(), loadHistorialRecargas()]);
    } catch (error) {
      console.error('Error recharging wallet:', error);
      setError(error.response?.data?.error || 'Error al recargar cartera');
    } finally {
      setLoading(false);
    }
  };

  const resetFormulario = () => {
    setFormularioTarjeta({
      propietario: '',
      numero_tarjeta: '',
      tipo_tarjeta: 'V',
      ccv: '',
      fecha_expiracion: ''
    });
  };

  const formatFecha = (fechaStr) => {
    return new Date(fechaStr).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  if (!user) {
    return (
      <div className="container py-4">
        <Alert variant="warning">
          Debes iniciar sesión para ver tus métodos de pago
        </Alert>
      </div>
    );
  }

  return (
    <div className="metodos-pago-container container py-4">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

      {/* Header con navegación */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Métodos de Pago y Cartera Digital</h2>
          <p className="text-muted mb-0">Gestiona tus métodos de pago y saldo digital</p>
        </div>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-secondary" 
            onClick={() => navigate('/dashboard')}
            className="d-flex align-items-center"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Volver al Dashboard
          </Button>
          <Button 
            variant="danger" 
            onClick={handleLogout}
            className="d-flex align-items-center"
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {/* Información del usuario */}
      <div className="user-info-bar mb-4 p-3 bg-light rounded">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="mb-1">
              <i className="bi bi-person-circle me-2"></i>
              {user.nombre} {user.apellido}
            </h6>
            <small className="text-muted">{user.email}</small>
          </div>
          <Badge bg="success" className="fs-6">Usuario Activo</Badge>
        </div>
      </div>

      {/* Botones de acción principales */}
      <div className="action-buttons mb-4">
        <div className="d-flex flex-wrap gap-2">
          <Button 
            variant="success" 
            onClick={() => setShowAddModal(true)} 
            className="d-flex align-items-center"
          >
            <i className="bi bi-plus-circle me-2"></i>
            Agregar Tarjeta
          </Button>
          <Button 
            variant="primary" 
            onClick={() => setShowRechargeModal(true)}
            disabled={metodosPago.length === 0}
            className="d-flex align-items-center"
          >
            <i className="bi bi-wallet2 me-2"></i>
            Recargar Cartera
          </Button>
          {metodosPago.length === 0 && (
            <small className="text-muted mt-2">
              <i className="bi bi-info-circle me-1"></i>
              Agrega una tarjeta para poder recargar tu cartera
            </small>
          )}
        </div>
      </div>

      {/* Sección de Cartera Digital */}
      <div className="cartera-section mb-4">
        <div className="card">
          <div className="card-header bg-success text-white">
            <h4 className="mb-0">
              <i className="bi bi-wallet me-2"></i>
              Cartera Digital
            </h4>
          </div>
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-6">
                <h3 className="mb-0">
                  Saldo disponible: 
                  <Badge bg="success" className="ms-2 fs-5">
                    ${cartera?.saldo?.toFixed(2) || '0.00'}
                  </Badge>
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Métodos de Pago */}
      <div className="metodos-section mb-4">
        <div className="card">
          <div className="card-header">
            <h4 className="mb-0">
              <i className="bi bi-credit-card me-2"></i>
              Mis Métodos de Pago
            </h4>
          </div>
          <div className="card-body">
            {loading && metodosPago.length === 0 ? (
              <div className="text-center py-4">
                <Spinner animation="border" />
                <p className="mt-3">Cargando métodos de pago...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Propietario</th>
                      <th>Número</th>
                      <th>Vencimiento</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metodosPago.map((metodo) => (
                      <tr key={metodo.id}>
                        <td>
                          <Badge bg="info">
                            <i className={`bi bi-credit-card me-1`}></i>
                            {metodo.tipo_tarjeta}
                          </Badge>
                        </td>
                        <td>{metodo.propietario}</td>
                        <td>
                          <code>{metodo.numero_tarjeta}</code>
                        </td>
                        <td>{metodo.fecha_expiracion}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleEliminarMetodo(metodo.id)}
                            disabled={loading}
                            className="d-flex align-items-center"
                          >
                            <i className="bi bi-trash me-1"></i>
                            Eliminar
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {metodosPago.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          <div className="text-muted">
                            <i className="bi bi-credit-card-2-front display-4 mb-3"></i>
                            <p className="mb-0">No tienes métodos de pago registrados</p>
                            <small>Agrega tu primera tarjeta para comenzar</small>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sección de Historial de Recargas */}
      <div className="historial-section">
        <div className="card">
          <div className="card-header">
            <h4 className="mb-0">
              <i className="bi bi-clock-history me-2"></i>
              Historial de Recargas
            </h4>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Monto</th>
                    <th>Método de Pago</th>
                  </tr>
                </thead>
                <tbody>
                  {historialRecargas.map((recarga) => (
                    <tr key={recarga.id}>
                      <td>
                        <i className="bi bi-calendar3 me-2"></i>
                        {formatFecha(recarga.fecha)}
                      </td>
                      <td>
                        <span className="text-success fw-bold">
                          <i className="bi bi-plus-circle me-1"></i>
                          ${recarga.monto.toFixed(2)}
                        </span>
                      </td>
                      <td>
                        <i className="bi bi-credit-card me-2"></i>
                        {recarga.tarjeta_propietario} ({recarga.tarjeta_numero})
                      </td>
                    </tr>
                  ))}
                  {historialRecargas.length === 0 && (
                    <tr>
                      <td colSpan="3" className="text-center py-4">
                        <div className="text-muted">
                          <i className="bi bi-clock-history display-4 mb-3"></i>
                          <p className="mb-0">No hay recargas registradas</p>
                          <small>Tus recargas aparecerán aquí</small>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal para Agregar Tarjeta */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>
            Agregar Nueva Tarjeta
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAgregarTarjeta}>
            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-person me-2"></i>
                Nombre del Propietario *
              </Form.Label>
              <Form.Control
                type="text"
                value={formularioTarjeta.propietario}
                onChange={(e) => setFormularioTarjeta({
                  ...formularioTarjeta,
                  propietario: e.target.value
                })}
                placeholder="Nombre como aparece en la tarjeta"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-credit-card me-2"></i>
                Número de Tarjeta *
              </Form.Label>
              <Form.Control
                type="text"
                value={formularioTarjeta.numero_tarjeta}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setFormularioTarjeta({
                    ...formularioTarjeta,
                    numero_tarjeta: value
                  });
                }}
                placeholder="1234567890123456"
                maxLength="16"
                required
              />
              <Form.Text className="text-muted">
                16 dígitos sin espacios
              </Form.Text>
            </Form.Group>

            <div className="row">
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-credit-card-2-front me-2"></i>
                    Tipo de Tarjeta *
                  </Form.Label>
                  <Form.Select
                    value={formularioTarjeta.tipo_tarjeta}
                    onChange={(e) => setFormularioTarjeta({
                      ...formularioTarjeta,
                      tipo_tarjeta: e.target.value
                    })}
                    required
                  >
                    <option value="V">Visa</option>
                    <option value="M">MasterCard</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-shield-lock me-2"></i>
                    CVV *
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formularioTarjeta.ccv}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setFormularioTarjeta({
                        ...formularioTarjeta,
                        ccv: value
                      });
                    }}
                    placeholder="123"
                    maxLength="3"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-calendar3 me-2"></i>
                    Vencimiento *
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={formularioTarjeta.fecha_expiracion}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.substring(0, 2) + '/' + value.substring(2, 4);
                      }
                      setFormularioTarjeta({
                        ...formularioTarjeta,
                        fecha_expiracion: value
                      });
                    }}
                    placeholder="MM/YY"
                    maxLength="5"
                    required
                  />
                </Form.Group>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                <i className="bi bi-x-circle me-2"></i>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Agregar Tarjeta
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal para Recargar Cartera */}
      <Modal show={showRechargeModal} onHide={() => setShowRechargeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-wallet2 me-2"></i>
            Recargar Cartera Digital
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleRecargarCartera}>
            <div className="mb-3 p-3 bg-light rounded">
              <div className="d-flex justify-content-between align-items-center">
                <span>Saldo actual:</span>
                <Badge bg="info" className="fs-6">
                  ${cartera?.saldo?.toFixed(2) || '0.00'}
                </Badge>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-currency-dollar me-2"></i>
                Monto a Recargar *
              </Form.Label>
              <div className="input-group">
                <span className="input-group-text">$</span>
                <Form.Control
                  type="number"
                  value={recargaMonto}
                  onChange={(e) => setRecargaMonto(e.target.value)}
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
              <Form.Text className="text-muted">
                Monto mínimo: $0.01
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-credit-card me-2"></i>
                Método de Pago *
              </Form.Label>
              <Form.Select
                value={metodoRecarga}
                onChange={(e) => setMetodoRecarga(e.target.value)}
                required
              >
                <option value="">Seleccionar método de pago</option>
                {metodosPago.map((metodo) => (
                  <option key={metodo.id} value={metodo.id}>
                    {metodo.tipo_tarjeta} - {metodo.propietario} ({metodo.numero_tarjeta})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            {recargaMonto && cartera && (
              <div className="mb-3 p-3 bg-light rounded">
                <div className="d-flex justify-content-between align-items-center">
                  <span>Nuevo saldo será:</span>
                  <Badge bg="success" className="fs-6">
                    ${(parseFloat(cartera.saldo) + parseFloat(recargaMonto || 0)).toFixed(2)}
                  </Badge>
                </div>
              </div>
            )}

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowRechargeModal(false)}>
                <i className="bi bi-x-circle me-2"></i>
                Cancelar
              </Button>
              <Button variant="success" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Recargar
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MetodosPago;