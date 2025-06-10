import { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Badge, Modal, Spinner, Table } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export default function Servicios() {
  const { user, isAdmin, logout } = useAuten();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [serviceTimes, setServiceTimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editService, setEditService] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    id_categoria: '',
    id_tiempo: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isAdmin()) {
      loadInitialData();
    }
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadServices(),
        loadCategories(),
        loadServiceTimes()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Error al cargar los datos iniciales');
    } finally {
      setLoading(false);
    }
  };

  const loadServices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/services`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setServices(response.data.services);
    } catch (error) {
      console.error('Error loading services:', error);
      throw error;
    }
  };

  const loadCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error loading categories:', error);
      throw error;
    }
  };

  const loadServiceTimes = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/service-times`);
      setServiceTimes(response.data.times);
    } catch (error) {
      console.error('Error loading service times:', error);
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validateForm = () => {
    if (!formData.nombre || !formData.descripcion || !formData.precio || !formData.id_categoria || !formData.id_tiempo) {
      setError('Todos los campos son obligatorios');
      return false;
    }

    if (isNaN(formData.precio) || parseFloat(formData.precio) <= 0) {
      setError('El precio debe ser un número mayor a 0');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const serviceData = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        precio: parseFloat(formData.precio),
        id_categoria: parseInt(formData.id_categoria),
        id_tiempo: parseInt(formData.id_tiempo)
      };

      if (editService) {
        // Actualizar servicio existente
        await axios.put(`${API_URL}/api/admin/services/${editService.id}`, serviceData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setSuccess('Servicio actualizado exitosamente');
      } else {
        // Crear nuevo servicio
        await axios.post(`${API_URL}/api/admin/services`, serviceData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setSuccess('Servicio creado exitosamente');
      }

      setShowModal(false);
      resetForm();
      await loadServices();
    } catch (error) {
      console.error('Error saving service:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Error al guardar el servicio');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (service) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/services/${service.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const serviceData = response.data.service;
      setEditService(serviceData);
      setFormData({
        nombre: serviceData.nombre,
        descripcion: serviceData.descripcion,
        precio: serviceData.precio.toString(),
        id_categoria: serviceData.id_categoria.toString(),
        id_tiempo: serviceData.id_tiempo.toString()
      });
      setShowModal(true);
    } catch (error) {
      console.error('Error loading service details:', error);
      setError('Error al cargar los detalles del servicio');
    }
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este servicio? Esta acción no se puede deshacer.')) {
      try {
        const token = localStorage.getItem('token');
        
        await axios.put(`${API_URL}/api/admin/services/${serviceId}/delete`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        setSuccess('Servicio eliminado exitosamente');
        await loadServices();
      } catch (error) {
        console.error('Error deleting service:', error);
        setError('Error al eliminar el servicio');
      }
    }
  };

  const handleCreateNew = () => {
    resetForm();
    setEditService(null);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      id_categoria: '',
      id_tiempo: ''
    });
    setEditService(null);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.nombre : 'Desconocida';
  };

  const getTimeName = (timeId) => {
    const time = serviceTimes.find(t => t.id === timeId);
    return time ? time.nombre : 'Desconocido';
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
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Gestión de Servicios</h1>
        <div>
          <Button variant="success" onClick={handleCreateNew} className="me-2">
            <i className="bi bi-plus-circle me-2"></i>
            Nuevo Servicio
          </Button>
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

      {loading && !services.length ? (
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
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Duración</th>
                <th>Estado</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id} className={!service.habilitado ? 'table-secondary' : ''}>
                  <td>{service.id}</td>
                  <td>{service.tipo_servicio.nombre}</td>
                  <td>{service.tipo_servicio.descripcion}</td>
                  <td>{service.categoria.nombre}</td>
                  <td>${service.precio}</td>
                  <td>{service.tiempo.nombre}</td>
                  <td>
                    <Badge bg={service.habilitado ? 'success' : 'danger'}>
                      {service.habilitado ? 'Activo' : 'Eliminado'}
                    </Badge>
                  </td>
                  <td>
                    {service.fecha_creacion ? new Date(service.fecha_creacion).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <div className="btn-group" role="group">
                      <Button 
                        size="sm" 
                        variant="warning"
                        onClick={() => handleEdit(service)}
                        disabled={!service.habilitado}
                      >
                        Editar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="danger"
                        onClick={() => handleDelete(service.id)}
                        disabled={!service.habilitado}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {services.length === 0 && (
            <div className="text-center py-4">
              <p className="text-muted">No hay servicios registrados</p>
            </div>
          )}
        </div>
      )}

      {/* Modal para crear/editar servicio */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editService ? 'Editar Servicio' : 'Crear Nuevo Servicio'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre del Servicio *</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                placeholder="Ej: Netflix Premium, Spotify Individual"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                placeholder="Describe las características del servicio"
                required
              />
            </Form.Group>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Categoría *</Form.Label>
                  <Form.Select
                    name="id_categoria"
                    value={formData.id_categoria}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Duración *</Form.Label>
                  <Form.Select
                    name="id_tiempo"
                    value={formData.id_tiempo}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Seleccionar duración</option>
                    {serviceTimes.map((time) => (
                      <option key={time.id} value={time.id}>
                        {time.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Precio *</Form.Label>
              <div className="input-group">
                <span className="input-group-text">$</span>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  name="precio"
                  value={formData.precio}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  required
                />
              </div>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Guardando...
                  </>
                ) : (
                  editService ? 'Actualizar' : 'Crear'
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}