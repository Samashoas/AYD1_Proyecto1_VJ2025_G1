import React, { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Card, Row, Col, Modal, Form, Spinner } from 'react-bootstrap';
import axios from 'axios';
import '../vcss/Esupscripciones.css';

const API_URL = 'http://127.0.0.1:5000';

const Esuscripciones = () => {
  const { user, logout } = useAuten();
  const navigate = useNavigate();
  
  // Estados principales
  const [servicios, setServicios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [opcionesPago, setOpcionesPago] = useState([]);
  const [saldoCartera, setSaldoCartera] = useState(0);
  
  // Estados de filtros y búsqueda
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  
  // Estados de UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Estados del modal de suscripción
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null);
  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState('');
  const [procesandoSuscripcion, setProcesandoSuscripcion] = useState(false);

  useEffect(() => {
    if (user) {
      loadInitialData();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadServicios();
    }
  }, [filtroNombre, filtroCategoria, user]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadCategorias(),
        loadOpcionesPago(),
        loadCartera()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Error al cargar datos iniciales');
    } finally {
      setLoading(false);
    }
  };

  const loadServicios = async () => {
    try {
      const params = new URLSearchParams();
      if (filtroNombre) params.append('search', filtroNombre);
      if (filtroCategoria) params.append('categoria', filtroCategoria);

      const response = await axios.get(`${API_URL}/api/services/catalog?${params}`);
      setServicios(response.data.servicios);
    } catch (error) {
      console.error('Error loading services:', error);
      setError('Error al cargar servicios');
    }
  };

  const loadCategorias = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/services/categories`);
      setCategorias(response.data.categorias);
    } catch (error) {
      console.error('Error loading categories:', error);
      throw error;
    }
  };

  const loadOpcionesPago = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/subscription-payment-options`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setOpcionesPago(response.data.opciones_pago);
    } catch (error) {
      console.error('Error loading payment options:', error);
      throw error;
    }
  };

  const loadCartera = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/wallet`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSaldoCartera(response.data.wallet.saldo);
    } catch (error) {
      console.error('Error loading wallet:', error);
      throw error;
    }
  };

  const handleSuscribirse = (servicio) => {
    if (!user) {
      setError("Debes iniciar sesión para suscribirte");
      return;
    }
    
    setServicioSeleccionado(servicio);
    setMetodoPagoSeleccionado('');
    setShowSubscribeModal(true);
  };

  const confirmarSuscripcion = async () => {
    if (!servicioSeleccionado || !metodoPagoSeleccionado) {
      setError('Selecciona un método de pago');
      return;
    }

    setProcesandoSuscripcion(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const opcionSeleccionada = opcionesPago.find(op => op.id === metodoPagoSeleccionado);
      
      const payload = {
        servicio_id: servicioSeleccionado.id,
        metodo_pago_tipo: opcionSeleccionada.tipo,
      };

      if (opcionSeleccionada.tipo === 'metodo_pago') {
        payload.metodo_pago_id = opcionSeleccionada.metodo_pago_id;
      }

      const response = await axios.post(`${API_URL}/api/user/subscriptions`, payload, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setSuccess(`¡Suscripción exitosa! ${response.data.message}`);
      setShowSubscribeModal(false);
      
      // Recargar datos
      await Promise.all([loadCartera(), loadOpcionesPago()]);
      
    } catch (error) {
      console.error('Error creating subscription:', error);
      setError(error.response?.data?.error || 'Error al crear la suscripción');
    } finally {
      setProcesandoSuscripcion(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  const calcularFechaVencimiento = (servicio) => {
    const fecha = new Date();
    const tiempo = servicio.tiempo.nombre.toLowerCase();
    
    if (tiempo.includes('mes')) {
      const meses = parseInt(tiempo) || 1;
      fecha.setMonth(fecha.getMonth() + meses);
    } else if (tiempo.includes('año')) {
      const años = parseInt(tiempo) || 1;
      fecha.setFullYear(fecha.getFullYear() + años);
    } else {
      fecha.setMonth(fecha.getMonth() + 1); // Default: 1 mes
    }
    
    return fecha.toLocaleDateString('es-ES');
  };

  if (!user) {
    return (
      <div className="container py-4">
        <Alert variant="warning">
          Debes iniciar sesión para explorar servicios y realizar suscripciones
        </Alert>
      </div>
    );
  }

  return (
    <div className="esuscripciones-container container py-4">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

      {/* Header con navegación */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Explorar y Suscribirse a Servicios</h2>
          <p className="text-muted mb-0">Descubre servicios disponibles y gestiona tus suscripciones</p>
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

      {/* Información del usuario y saldo */}
      <div className="user-info-bar mb-4 p-3 bg-light rounded">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="mb-1">
              <i className="bi bi-person-circle me-2"></i>
              {user.nombre} {user.apellido}
            </h6>
            <small className="text-muted">{user.email}</small>
          </div>
          <div className="d-flex align-items-center gap-3">
            <Badge bg="info" className="fs-6">
              <i className="bi bi-wallet me-1"></i>
              Saldo: ${saldoCartera.toFixed(2)}
            </Badge>
            <Button 
              variant="outline-primary" 
              size="sm"
              onClick={() => navigate('/metodos-pago')}
            >
              <i className="bi bi-credit-card me-1"></i>
              Gestionar Pagos
            </Button>
          </div>
        </div>
      </div>

      {/* Filtros de búsqueda */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">
            <i className="bi bi-funnel me-2"></i>
            Filtros de Búsqueda
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Buscar por nombre del servicio</Form.Label>
                <Form.Control
                  type="text"
                  value={filtroNombre}
                  onChange={(e) => setFiltroNombre(e.target.value)}
                  placeholder="Escribe el nombre del servicio..."
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Filtrar por categoría</Form.Label>
                <Form.Select 
                  value={filtroCategoria} 
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre} ({categoria.total_servicios} servicios)
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          {(filtroNombre || filtroCategoria) && (
            <div className="d-flex justify-content-end">
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => {
                  setFiltroNombre('');
                  setFiltroCategoria('');
                }}
              >
                <i className="bi bi-x-circle me-1"></i>
                Limpiar Filtros
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Lista de servicios */}
      <div className="servicios-section">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4>
            <i className="bi bi-grid-3x3-gap me-2"></i>
            Servicios Disponibles
          </h4>
          <Badge bg="secondary">{servicios.length} servicios encontrados</Badge>
        </div>

        {loading && servicios.length === 0 ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
            <p className="mt-3">Cargando servicios...</p>
          </div>
        ) : (
          <Row>
            {servicios.map((servicio) => (
              <Col key={servicio.id} lg={4} md={6} className="mb-4">
                <Card className="h-100 service-card">
                  <Card.Header className="bg-primary text-white">
                    <h6 className="mb-0">{servicio.tipo_servicio.nombre}</h6>
                    <small>{servicio.categoria.nombre}</small>
                  </Card.Header>
                  <Card.Body className="d-flex flex-column">
                    <p className="card-text flex-grow-1">
                      {servicio.tipo_servicio.descripcion}
                    </p>
                    
                    <div className="service-details mb-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span><strong>Precio:</strong></span>
                        <Badge bg="success" className="fs-6">
                          ${servicio.precio.toFixed(2)}
                        </Badge>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span><strong>Duración:</strong></span>
                        <span>{servicio.tiempo.nombre}</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span><strong>Vence:</strong></span>
                        <span>{calcularFechaVencimiento(servicio)}</span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="primary" 
                      onClick={() => handleSuscribirse(servicio)}
                      className="w-100"
                      disabled={saldoCartera < servicio.precio && opcionesPago.filter(op => op.tipo === 'metodo_pago').length === 0}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Suscribirse
                    </Button>
                    
                    {saldoCartera < servicio.precio && opcionesPago.filter(op => op.tipo === 'metodo_pago').length === 0 && (
                      <small className="text-danger mt-2">
                        <i className="bi bi-exclamation-triangle me-1"></i>
                        Saldo insuficiente y sin métodos de pago
                      </small>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
            
            {servicios.length === 0 && !loading && (
              <Col xs={12}>
                <div className="text-center py-5">
                  <i className="bi bi-search display-1 text-muted mb-3"></i>
                  <h5>No se encontraron servicios</h5>
                  <p className="text-muted">
                    {filtroNombre || filtroCategoria 
                      ? 'Intenta con otros criterios de búsqueda' 
                      : 'No hay servicios disponibles en este momento'}
                  </p>
                </div>
              </Col>
            )}
          </Row>
        )}
      </div>

      {/* Modal de suscripción */}
      <Modal show={showSubscribeModal} onHide={() => setShowSubscribeModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>
            Confirmar Suscripción
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {servicioSeleccionado && (
            <>
              <div className="service-summary mb-4 p-3 bg-light rounded">
                <h5>{servicioSeleccionado.tipo_servicio.nombre}</h5>
                <p className="text-muted mb-2">{servicioSeleccionado.tipo_servicio.descripcion}</p>
                <Row>
                  <Col md={6}>
                    <p><strong>Categoría:</strong> {servicioSeleccionado.categoria.nombre}</p>
                    <p><strong>Duración:</strong> {servicioSeleccionado.tiempo.nombre}</p>
                  </Col>
                  <Col md={6}>
                    <p><strong>Precio:</strong> <Badge bg="success">${servicioSeleccionado.precio.toFixed(2)}</Badge></p>
                    <p><strong>Vencimiento:</strong> {calcularFechaVencimiento(servicioSeleccionado)}</p>
                  </Col>
                </Row>
              </div>

              <h6 className="mb-3">Selecciona tu método de pago:</h6>
              
              {opcionesPago.map((opcion) => (
                <Form.Check
                  key={opcion.id}
                  type="radio"
                  id={opcion.id}
                  name="metodoPago"
                  value={opcion.id}
                  checked={metodoPagoSeleccionado === opcion.id}
                  onChange={(e) => setMetodoPagoSeleccionado(e.target.value)}
                  disabled={opcion.tipo === 'cartera' && opcion.saldo < servicioSeleccionado.precio}
                  label={
                    <div className="payment-option">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{opcion.nombre}</strong>
                          <br />
                          <small className="text-muted">{opcion.descripcion}</small>
                        </div>
                        {opcion.tipo === 'cartera' && opcion.saldo < servicioSeleccionado.precio && (
                          <Badge bg="danger">Saldo insuficiente</Badge>
                        )}
                      </div>
                    </div>
                  }
                  className="mb-3 p-3 border rounded"
                />
              ))}

              {opcionesPago.length === 0 && (
                <div className="text-center py-3">
                  <i className="bi bi-exclamation-triangle text-warning display-4"></i>
                  <p className="mt-3">No tienes métodos de pago configurados</p>
                  <Button variant="primary" onClick={() => navigate('/metodos-pago')}>
                    Configurar Métodos de Pago
                  </Button>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSubscribeModal(false)}>
            <i className="bi bi-x-circle me-2"></i>
            Cancelar
          </Button>
          <Button 
            variant="success" 
            onClick={confirmarSuscripcion}
            disabled={!metodoPagoSeleccionado || procesandoSuscripcion || opcionesPago.length === 0}
          >
            {procesandoSuscripcion ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Procesando...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Confirmar Suscripción
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Esuscripciones;