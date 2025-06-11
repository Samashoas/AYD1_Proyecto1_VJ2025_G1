import React, { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Card, Row, Col, Modal, Form, Spinner, Table } from 'react-bootstrap';
import axios from 'axios';
import '../vcss/UsuarioSus.css';

const API_URL = 'http://127.0.0.1:5000';

const UsuarioSus = () => {
  const { user, logout } = useAuten();
  const navigate = useNavigate();
  
  // Estados principales
  const [suscripciones, setSuscripciones] = useState([]);
  const [suscripcionesActivas, setSuscripcionesActivas] = useState([]);
  const [estadisticas, setEstadisticas] = useState({});
  const [filtros, setFiltros] = useState({ estados: [], categorias: [] });
  
  // Estados de filtros
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [vistaActual, setVistaActual] = useState('historial'); // 'historial' o 'activas'
  
  // Estados de UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Estados del modal de cancelación
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [suscripcionACancelar, setSuscripcionACancelar] = useState(null);
  const [motivoCancelacion, setMotivoCancelacion] = useState('');
  const [procesandoCancelacion, setProcesandoCancelacion] = useState(false);
  
  // Estados del modal de detalles
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [suscripcionDetalle, setSuscripcionDetalle] = useState(null);

  useEffect(() => {
    if (user) {
      loadInitialData();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      if (vistaActual === 'historial') {
        loadHistorialSuscripciones();
      } else {
        loadSuscripcionesActivas();
      }
    }
  }, [filtroEstado, filtroCategoria, vistaActual, user]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadFiltros(),
        loadHistorialSuscripciones(),
        loadSuscripcionesActivas()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Error al cargar los datos iniciales');
    } finally {
      setLoading(false);
    }
  };

  const loadFiltros = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/subscriptions/filter-options`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setFiltros(response.data);
    } catch (error) {
      console.error('Error loading filters:', error);
      throw error;
    }
  };

  const loadHistorialSuscripciones = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filtroEstado) params.append('estado', filtroEstado);
      if (filtroCategoria) params.append('categoria', filtroCategoria);

      const response = await axios.get(`${API_URL}/api/user/subscriptions/history?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setSuscripciones(response.data.suscripciones);
      setEstadisticas(response.data.estadisticas);
    } catch (error) {
      console.error('Error loading subscription history:', error);
      setError('Error al cargar historial de suscripciones');
    }
  };

  const loadSuscripcionesActivas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/subscriptions/active`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSuscripcionesActivas(response.data.suscripciones_activas);
    } catch (error) {
      console.error('Error loading active subscriptions:', error);
      setError('Error al cargar suscripciones activas');
    }
  };

  const handleCancelarSuscripcion = (suscripcion) => {
    setSuscripcionACancelar(suscripcion);
    setMotivoCancelacion('');
    setShowCancelModal(true);
  };

  const confirmarCancelacion = async () => {
    if (!suscripcionACancelar) return;
    
    setProcesandoCancelacion(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/api/user/subscriptions/${suscripcionACancelar.id}/cancel`,
        { motivo: motivoCancelacion || 'Cancelación solicitada por el usuario' },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      setSuccess(`Suscripción cancelada exitosamente: ${response.data.message}`);
      setShowCancelModal(false);
      
      // Recargar datos
      await Promise.all([loadHistorialSuscripciones(), loadSuscripcionesActivas()]);
      
    } catch (error) {
      console.error('Error canceling subscription:', error);
      setError(error.response?.data?.error || 'Error al cancelar la suscripción');
    } finally {
      setProcesandoCancelacion(false);
    }
  };

  const handleVerDetalles = async (suscripcionId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/subscriptions/${suscripcionId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setSuscripcionDetalle(response.data.suscripcion);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading subscription details:', error);
      setError('Error al cargar detalles de la suscripción');
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  const getEstadoBadge = (estado) => {
    const variants = {
      'ACTIVA': 'success',
      'CANCELADA': 'danger',
      'VENCIDA': 'warning',
      'INACTIVA': 'secondary'
    };
    return variants[estado] || 'secondary';
  };

  const formatearFecha = (fechaStr) => {
    return new Date(fechaStr).toLocaleDateString('es-ES');
  };

  if (!user) {
    return (
      <div className="container py-4">
        <Alert variant="warning">
          Debes iniciar sesión para ver tus suscripciones
        </Alert>
      </div>
    );
  }

  return (
    <div className="usuario-sus-container container py-4">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

      {/* Header con navegación */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestión de Mis Suscripciones</h2>
          <p className="text-muted mb-0">Administra tu historial y suscripciones activas</p>
        </div>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-primary" 
            onClick={() => navigate('/esuscripciones')}
            className="d-flex align-items-center"
          >
            <i className="bi bi-plus-circle me-2"></i>
            Explorar Servicios
          </Button>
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

      {/* Estadísticas generales */}
      {estadisticas && Object.keys(estadisticas).length > 0 && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="stat-card">
              <Card.Body className="text-center">
                <h4 className="text-primary">{estadisticas.total_suscripciones}</h4>
                <small className="text-muted">Total Suscripciones</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="stat-card">
              <Card.Body className="text-center">
                <h4 className="text-success">{estadisticas.activas}</h4>
                <small className="text-muted">Activas</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="stat-card">
              <Card.Body className="text-center">
                <h4 className="text-warning">{estadisticas.canceladas}</h4>
                <small className="text-muted">Canceladas</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="stat-card">
              <Card.Body className="text-center">
                <h4 className="text-info">${estadisticas.gasto_mensual_estimado?.toFixed(2)}</h4>
                <small className="text-muted">Gasto</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Selector de vista y filtros */}
      <Card className="mb-4">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <div className="btn-group" role="group">
              <Button
                variant={vistaActual === 'historial' ? 'primary' : 'outline-primary'}
                onClick={() => setVistaActual('historial')}
              >
                <i className="bi bi-clock-history me-2"></i>
                Historial Completo
              </Button>
              <Button
                variant={vistaActual === 'activas' ? 'success' : 'outline-success'}
                onClick={() => setVistaActual('activas')}
              >
                <i className="bi bi-check-circle me-2"></i>
                Solo Activas
              </Button>
            </div>
            
            {vistaActual === 'historial' && (
              <div className="d-flex gap-2">
                <Form.Select 
                  size="sm"
                  value={filtroEstado} 
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  style={{ width: '150px' }}
                >
                  <option value="">Todos los estados</option>
                  {filtros.estados?.map((estado) => (
                    <option key={estado.id} value={estado.nombre}>
                      {estado.display}
                    </option>
                  ))}
                </Form.Select>
                
                <Form.Select 
                  size="sm"
                  value={filtroCategoria} 
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                  style={{ width: '150px' }}
                >
                  <option value="">Todas las categorías</option>
                  {filtros.categorias?.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </Form.Select>
                
                {(filtroEstado || filtroCategoria) && (
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => {
                      setFiltroEstado('');
                      setFiltroCategoria('');
                    }}
                  >
                    <i className="bi bi-x-circle"></i>
                  </Button>
                )}
              </div>
            )}
          </div>
        </Card.Header>
      </Card>

      {/* Vista de suscripciones */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
          <p className="mt-3">Cargando suscripciones...</p>
        </div>
      ) : vistaActual === 'historial' ? (
        <Card>
          <Card.Header>
            <h5 className="mb-0">
              <i className="bi bi-list-ul me-2"></i>
              Historial de Suscripciones
              <Badge bg="secondary" className="ms-2">{suscripciones.length}</Badge>
            </h5>
          </Card.Header>
          <Card.Body>
            {suscripciones.length > 0 ? (
              <div className="table-responsive">
                <Table striped hover>
                  <thead>
                    <tr>
                      <th>Servicio</th>
                      <th>Categoría</th>
                      <th>Estado</th>
                      <th>Precio</th>
                      <th>Inicio</th>
                      <th>Vencimiento</th>
                      <th>Días Restantes</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suscripciones.map((suscripcion) => (
                      <tr key={suscripcion.id}>
                        <td>
                          <div>
                            <strong>{suscripcion.servicio.nombre}</strong>
                            <br />
                            <small className="text-muted">{suscripcion.servicio.tiempo}</small>
                          </div>
                        </td>
                        <td>
                          <Badge bg="info">{suscripcion.servicio.categoria}</Badge>
                        </td>
                        <td>
                          <Badge bg={getEstadoBadge(suscripcion.estado)}>
                            {suscripcion.estado_visual}
                          </Badge>
                        </td>
                        <td>${suscripcion.precio.toFixed(2)}</td>
                        <td>{formatearFecha(suscripcion.fecha_inicio)}</td>
                        <td>{formatearFecha(suscripcion.fecha_vencimiento)}</td>
                        <td>
                          {suscripcion.dias_restantes !== null ? (
                            <span className={suscripcion.dias_restantes <= 7 ? 'text-warning fw-bold' : ''}>
                              {suscripcion.dias_restantes} días
                            </span>
                          ) : (
                            <span className="text-muted">N/A</span>
                          )}
                        </td>
                        <td>
                          <div className="btn-group" size="sm">
                            <Button
                              size="sm"
                              variant="outline-info"
                              onClick={() => handleVerDetalles(suscripcion.id)}
                            >
                              <i className="bi bi-eye"></i>
                            </Button>
                            {suscripcion.puede_cancelar && (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleCancelarSuscripcion(suscripcion)}
                              >
                                <i className="bi bi-x-circle"></i>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="bi bi-inbox display-4 text-muted"></i>
                <h5 className="mt-3">No hay suscripciones</h5>
                <p className="text-muted">
                  {filtroEstado || filtroCategoria 
                    ? 'No se encontraron suscripciones con los filtros aplicados' 
                    : 'Aún no tienes suscripciones registradas'}
                </p>
                <Button variant="primary" onClick={() => navigate('/esuscripciones')}>
                  <i className="bi bi-search me-2"></i>
                  Explorar Servicios
                </Button>
              </div>
            )}
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {suscripcionesActivas.length > 0 ? (
            suscripcionesActivas.map((suscripcion) => (
              <Col key={suscripcion.id} lg={4} md={6} className="mb-4">
                <Card className={`subscription-card h-100 ${suscripcion.proximo_a_vencer ? 'border-warning' : ''}`}>
                  <Card.Header className="bg-success text-white d-flex justify-content-between align-items-center">
                    <h6 className="mb-0">{suscripcion.servicio.nombre}</h6>
                    {suscripcion.proximo_a_vencer && (
                      <Badge bg="warning" text="dark">
                        <i className="bi bi-exclamation-triangle me-1"></i>
                        Por vencer
                      </Badge>
                    )}
                  </Card.Header>
                  <Card.Body>
                    <p className="text-muted">{suscripcion.servicio.descripcion}</p>
                    
                    <div className="subscription-details">
                      <div className="d-flex justify-content-between mb-2">
                        <span><strong>Categoría:</strong></span>
                        <Badge bg="info">{suscripcion.servicio.categoria}</Badge>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span><strong>Precio:</strong></span>
                        <span className="text-success fw-bold">${suscripcion.precio.toFixed(2)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span><strong>Vence:</strong></span>
                        <span>{formatearFecha(suscripcion.fecha_vencimiento)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-3">
                        <span><strong>Días restantes:</strong></span>
                        <span className={suscripcion.dias_restantes <= 7 ? 'text-warning fw-bold' : 'text-success'}>
                          {suscripcion.dias_restantes} días
                        </span>
                      </div>
                    </div>
                    
                    <div className="d-flex gap-2">
                      <Button 
                        size="sm"
                        variant="outline-info" 
                        onClick={() => handleVerDetalles(suscripcion.id)}
                        className="flex-grow-1"
                      >
                        <i className="bi bi-eye me-1"></i>
                        Ver Detalles
                      </Button>
                      <Button 
                        size="sm"
                        variant="outline-danger" 
                        onClick={() => handleCancelarSuscripcion(suscripcion)}
                      >
                        <i className="bi bi-x-circle me-1"></i>
                        Cancelar
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col xs={12}>
              <div className="text-center py-5">
                <i className="bi bi-check-circle display-1 text-muted"></i>
                <h4 className="mt-3">No tienes suscripciones activas</h4>
                <p className="text-muted">Explora nuestro catálogo para encontrar servicios que te interesen</p>
                <Button variant="success" onClick={() => navigate('/esuscripciones')}>
                  <i className="bi bi-search me-2"></i>
                  Explorar Servicios
                </Button>
              </div>
            </Col>
          )}
        </Row>
      )}

      {/* Modal de cancelación */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-exclamation-triangle text-warning me-2"></i>
            Cancelar Suscripción
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {suscripcionACancelar && (
            <>
              <div className="alert alert-warning">
                <strong>¿Estás seguro de cancelar esta suscripción?</strong>
                <br />
                <strong>Servicio:</strong> {suscripcionACancelar.servicio?.nombre || suscripcionACancelar.servicio_nombre}
                <br />
                <strong>Precio:</strong> ${suscripcionACancelar.precio.toFixed(2)}
              </div>
              
              <Form.Group className="mb-3">
                <Form.Label>Motivo de cancelación (opcional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={motivoCancelacion}
                  onChange={(e) => setMotivoCancelacion(e.target.value)}
                  placeholder="Ej: No uso el servicio, precio muy alto, encontré una alternativa mejor..."
                />
              </Form.Group>
              
              <div className="alert alert-info">
                <i className="bi bi-info-circle me-2"></i>
                La cancelación será efectiva inmediatamente y no se realizarán más cobros.
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
            <i className="bi bi-x-circle me-2"></i>
            No, mantener suscripción
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmarCancelacion}
            disabled={procesandoCancelacion}
          >
            {procesandoCancelacion ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Cancelando...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Sí, cancelar suscripción
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de detalles */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-info-circle me-2"></i>
            Detalles de Suscripción
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {suscripcionDetalle && (
            <div>
              <div className="subscription-header mb-4 p-3 bg-light rounded">
                <h5>{suscripcionDetalle.servicio.nombre}</h5>
                <p className="text-muted mb-2">{suscripcionDetalle.servicio.descripcion}</p>
                <div className="d-flex justify-content-between">
                  <Badge bg={getEstadoBadge(suscripcionDetalle.estado)} className="fs-6">
                    {suscripcionDetalle.estado}
                  </Badge>
                  <span className="text-success fw-bold fs-5">
                    ${suscripcionDetalle.precio.toFixed(2)}
                  </span>
                </div>
              </div>

              <Row>
                <Col md={6}>
                  <h6>Información General</h6>
                  <Table size="sm" borderless>
                    <tbody>
                      <tr>
                        <td><strong>Categoría:</strong></td>
                        <td>{suscripcionDetalle.servicio.categoria}</td>
                      </tr>
                      <tr>
                        <td><strong>Duración:</strong></td>
                        <td>{suscripcionDetalle.servicio.tiempo}</td>
                      </tr>
                      <tr>
                        <td><strong>Método de pago:</strong></td>
                        <td>{suscripcionDetalle.metodo_pago}</td>
                      </tr>
                      <tr>
                        <td><strong>Fecha inicio:</strong></td>
                        <td>{formatearFecha(suscripcionDetalle.fecha_inicio)}</td>
                      </tr>
                      <tr>
                        <td><strong>Fecha vencimiento:</strong></td>
                        <td>{formatearFecha(suscripcionDetalle.fecha_vencimiento)}</td>
                      </tr>
                      {suscripcionDetalle.dias_restantes !== null && (
                        <tr>
                          <td><strong>Días restantes:</strong></td>
                          <td className={suscripcionDetalle.dias_restantes <= 7 ? 'text-warning fw-bold' : ''}>
                            {suscripcionDetalle.dias_restantes} días
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Col>
                <Col md={6}>
                  <h6>Historial de Transacciones</h6>
                  {suscripcionDetalle.historial_transacciones?.length > 0 ? (
                    <div className="transaction-history">
                      {suscripcionDetalle.historial_transacciones.map((transaccion, index) => (
                        <div key={index} className="transaction-item p-2 border-bottom">
                          <div className="d-flex justify-content-between">
                            <span>{formatearFecha(transaccion.fecha)}</span>
                            <span className="text-success">
                              ${transaccion.monto.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">No hay transacciones registradas</p>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            <i className="bi bi-x-circle me-2"></i>
            Cerrar
          </Button>
          {suscripcionDetalle?.puede_cancelar && (
            <Button 
              variant="danger" 
              onClick={() => {
                setShowDetailsModal(false);
                handleCancelarSuscripcion(suscripcionDetalle);
              }}
            >
              <i className="bi bi-x-circle me-2"></i>
              Cancelar Suscripción
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UsuarioSus;