import { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Badge, Modal, Spinner, Table, Row, Col, Card } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export default function GestionSuscripciones() {
  const { user, isAdmin, logout } = useAuten();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [stats, setStats] = useState(null);
  const [filterOptions, setFilterOptions] = useState({ estados: [], categorias: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Estados para filtros
  const [filters, setFilters] = useState({
    status: '',
    service_type: '',
    date: ''
  });

  // Estado para modal de detalles
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isAdmin()) {
      loadInitialData();
    }
  }, []);

  useEffect(() => {
    if (isAdmin()) {
      loadSubscriptions();
    }
  }, [filters]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadSubscriptions(),
        loadStats(),
        loadFilterOptions()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Error al cargar los datos iniciales');
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.service_type) params.append('service_type', filters.service_type);
      if (filters.date) params.append('date', filters.date);
      
      const response = await axios.get(`${API_URL}/api/admin/subscriptions?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSubscriptions(response.data.subscriptions);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      throw error;
    }
  };

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/subscriptions/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
      throw error;
    }
  };

  const loadFilterOptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/subscriptions/filter-options`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setFilterOptions(response.data);
    } catch (error) {
      console.error('Error loading filter options:', error);
      throw error;
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      service_type: '',
      date: ''
    });
  };

  const handleViewDetails = async (subscriptionId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/subscriptions/${subscriptionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSelectedSubscription(response.data.subscription);
      setShowModal(true);
    } catch (error) {
      console.error('Error loading subscription details:', error);
      setError('Error al cargar los detalles de la suscripción');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (subscriptionId, newStatusId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/admin/subscriptions/${subscriptionId}/status`, 
        { estado_id: newStatusId },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setSuccess('Estado de suscripción actualizado exitosamente');
      await loadSubscriptions();
      await loadStats();
      setShowModal(false);
    } catch (error) {
      console.error('Error updating subscription status:', error);
      setError('Error al actualizar el estado de la suscripción');
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status.toUpperCase()) {
      case 'ACTIVA': return 'success';
      case 'CANCELADA': return 'danger';
      case 'VENCIDA': return 'warning';
      case 'INACTIVA': return 'secondary';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  if (!isAdmin()) {
    return (
      <div className="container py-4">
        <Alert variant="danger">
          No tienes permisos para acceder a esta página.
        </Alert>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Gestión de Suscripciones</h1>
        <div>
          <Button variant="secondary" onClick={() => navigate('/dashboard')} className="me-2">
            Volver al Dashboard
          </Button>
          <Button variant="danger" onClick={logout}>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

      {/* Estadísticas */}
      {stats && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-primary">{subscriptions.length}</h3>
                <p className="text-muted mb-0">Total Suscripciones</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-success">
                  {stats.by_status.find(s => s.estado === 'ACTIVA')?.total || 0}
                </h3>
                <p className="text-muted mb-0">Activas</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-warning">{stats.expiring_soon}</h3>
                <p className="text-muted mb-0">Vencen Pronto</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-info">
                  {formatCurrency(stats.by_category.reduce((sum, cat) => sum + cat.ingresos, 0))}
                </h3>
                <p className="text-muted mb-0">Ingresos Activos</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Filtros */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Filtros de Búsqueda</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Estado</Form.Label>
                <Form.Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">Todos los estados</option>
                  {filterOptions.estados.map((estado) => (
                    <option key={estado.id} value={estado.nombre}>
                      {estado.nombre}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Categoría de Servicio</Form.Label>
                <Form.Select
                  value={filters.service_type}
                  onChange={(e) => handleFilterChange('service_type', e.target.value)}
                >
                  <option value="">Todas las categorías</option>
                  {filterOptions.categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.nombre}>
                      {categoria.nombre}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Fecha de Vencimiento</Form.Label>
                <Form.Control
                  type="month"
                  value={filters.date}
                  onChange={(e) => handleFilterChange('date', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <Button variant="outline-secondary" onClick={clearFilters} className="mb-3">
                Limpiar Filtros
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tabla de Suscripciones */}
      {loading ? (
        <div className="text-center my-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </Spinner>
        </div>
      ) : (
        <div className="table-responsive">
          <Table striped hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Servicio</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Fecha Inicio</th>
                <th>Fecha Vencimiento</th>
                <th>Método Pago</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((subscription) => (
                <tr key={subscription.id}>
                  <td>{subscription.id}</td>
                  <td>
                    <div>
                      <strong>{subscription.usuario.nombre} {subscription.usuario.apellido}</strong>
                      <br />
                      <small className="text-muted">{subscription.usuario.email}</small>
                    </div>
                  </td>
                  <td>
                    <div>
                      <strong>{subscription.servicio.tipo_servicio}</strong>
                      <br />
                      <small className="text-muted">{subscription.servicio.descripcion}</small>
                    </div>
                  </td>
                  <td>{subscription.servicio.categoria}</td>
                  <td>{formatCurrency(subscription.servicio.precio)}</td>
                  <td>
                    <Badge bg={getStatusBadgeVariant(subscription.estado)}>
                      {subscription.estado}
                    </Badge>
                  </td>
                  <td>{formatDate(subscription.fecha_inicio)}</td>
                  <td>{formatDate(subscription.fecha_vencimiento)}</td>
                  <td>{subscription.metodo_pago}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="info"
                      onClick={() => handleViewDetails(subscription.id)}
                    >
                      Ver Detalles
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {subscriptions.length === 0 && (
            <div className="text-center py-4">
              <p className="text-muted">No se encontraron suscripciones con los filtros aplicados</p>
            </div>
          )}
        </div>
      )}

      {/* Modal de Detalles */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalles de Suscripción</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedSubscription && (
            <div>
              <Row>
                <Col md={6}>
                  <h5>Información del Usuario</h5>
                  <p><strong>Nombre:</strong> {selectedSubscription.usuario_nombre} {selectedSubscription.usuario_apellido}</p>
                  <p><strong>Email:</strong> {selectedSubscription.usuario_email}</p>
                </Col>
                <Col md={6}>
                  <h5>Información del Servicio</h5>
                  <p><strong>Tipo:</strong> {selectedSubscription.tipo_servicio}</p>
                  <p><strong>Categoría:</strong> {selectedSubscription.categoria_servicio}</p>
                </Col>
              </Row>
              
              <Row className="mt-3">
                <Col md={6}>
                  <h5>Fechas</h5>
                  <p><strong>Inicio:</strong> {formatDate(selectedSubscription.fecha_inicio)}</p>
                  <p><strong>Vencimiento:</strong> {formatDate(selectedSubscription.fecha_vencimiento)}</p>
                </Col>
                <Col md={6}>
                  <h5>Estado Actual</h5>
                  <Badge bg={getStatusBadgeVariant(selectedSubscription.estado)} className="fs-6">
                    {selectedSubscription.estado}
                  </Badge>
                  
                  <div className="mt-3">
                    <Form.Label>Cambiar Estado:</Form.Label>
                    <Form.Select
                      onChange={(e) => {
                        if (e.target.value && window.confirm('¿Estás seguro de cambiar el estado de esta suscripción?')) {
                          handleUpdateStatus(selectedSubscription.id, parseInt(e.target.value));
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="">Seleccionar nuevo estado</option>
                      {filterOptions.estados.map((estado) => (
                        <option key={estado.id} value={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}