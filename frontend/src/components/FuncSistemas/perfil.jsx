import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuten } from "./Auten";
import { Button, Form, Alert, Spinner, Row, Col, Card } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export default function Perfil() {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuten();
  const [loading, setLoading] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    nombre_usuario: '',
    password: '',
    confirmPassword: '',
    id_pais: 1,
    numero: '',
    id_extension: 1,
    verificado: false
  });

  // Mapeos para países y extensiones
  const paisesMap = {
    1: 'EEUU',
    2: 'México',
    3: 'Guatemala', 
    4: 'El Salvador',
    5: 'España'
  };

  const extensionesMap = {
    1: '+1',
    2: '+52',
    3: '+502',
    4: '+503', 
    5: '+34'
  };

  // Cargar datos del perfil del usuario
  useEffect(() => {
    if (user && !isAdmin()) {
      loadUserProfile();
    }
  }, [user]);

  const loadUserProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const userData = response.data.user;
      setUserProfile(userData);
      
      setFormData({
        nombre: userData.nombre || '',
        apellido: userData.apellido || '',
        correo: userData.email || '',
        nombre_usuario: userData.username || '',
        password: '',
        confirmPassword: '',
        id_pais: userData.id_pais || 1,
        numero: userData.telefono || '',
        id_extension: userData.id_extension || 1,
        verificado: userData.verificado || false
      });
      
    } catch (error) {
      console.error('Error loading profile:', error);
      setError('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    // Validar que todos los campos obligatorios estén completos
    if (!formData.nombre || !formData.apellido || !formData.correo || !formData.nombre_usuario) {
      setError('Por favor complete todos los campos obligatorios');
      return false;
    }

    // Validar contraseña si se está cambiando
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }

    if (formData.password && formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.correo)) {
      setError('Por favor ingrese un email válido');
      return false;
    }

    // Validar número de teléfono
    if (formData.numero) {
      const phoneRegex = /^[0-9]{7,15}$/;
      if (!phoneRegex.test(formData.numero)) {
        setError('Número de teléfono inválido (solo números, 7-15 dígitos)');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const updateData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        correo: formData.correo,
        nombre_usuario: formData.nombre_usuario,
        id_pais: parseInt(formData.id_pais),
        numero: formData.numero,
        id_extension: parseInt(formData.id_extension)
      };

      // Solo incluir password si se proporcionó una nueva
      if (formData.password && formData.password.trim() !== '') {
        updateData.password = formData.password;
      }

      await axios.put(`${API_URL}/api/user/profile`, updateData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSuccess('Perfil actualizado correctamente');
      // Recargar datos del perfil
      await loadUserProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Error al actualizar el perfil');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    setError('');
    setSuccess('');
    setLoadingVerify(true);

    try {
      const token = localStorage.getItem('token');
      
      await axios.put(`${API_URL}/api/user/verify-email`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setSuccess('¡Correo verificado exitosamente!');
      // Recargar datos del perfil para actualizar el estado de verificación
      await loadUserProfile();
    } catch (error) {
      console.error('Error verifying email:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Error al verificar el correo electrónico');
      }
    } finally {
      setLoadingVerify(false);
    }
  };

  if (isAdmin()) {
    return (
      <div className="container py-4">
        <Alert variant="info">
          Los administradores deben usar la gestión de usuarios para editar perfiles.
          <Button variant="link" onClick={() => navigate('/admin/users')}>
            Ir a Gestión de Usuarios
          </Button>
        </Alert>
      </div>
    );
  }

  if (loading && !userProfile) {
    return (
      <div className="container py-4 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: '800px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Mi Perfil</h2>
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

      {/* Estado de verificación */}
      {userProfile && (
        <Card className="mb-4">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-1">Estado de Verificación</h5>
                <p className="mb-0">
                  Tu correo electrónico está: {' '}
                  <span className={`badge ${formData.verificado ? 'bg-success' : 'bg-warning'}`}>
                    {formData.verificado ? 'Verificado' : 'No Verificado'}
                  </span>
                </p>
              </div>
              {!formData.verificado && (
                <Button 
                  variant="primary" 
                  onClick={handleVerifyEmail}
                  disabled={loadingVerify}
                >
                  {loadingVerify ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Verificando...
                    </>
                  ) : (
                    'Verificar Correo'
                  )}
                </Button>
              )}
            </div>
          </Card.Body>
        </Card>
      )}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre *</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Apellido *</Form.Label>
              <Form.Control
                type="text"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Correo Electrónico *</Form.Label>
              <Form.Control
                type="email"
                name="correo"
                value={formData.correo}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre de Usuario *</Form.Label>
              <Form.Control
                type="text"
                name="nombre_usuario"
                value={formData.nombre_usuario}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Nueva Contraseña</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Dejar en blanco para no cambiar"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Confirmar Contraseña</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirmar nueva contraseña"
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3">
          <Form.Label>País *</Form.Label>
          <Form.Select
            name="id_pais"
            value={formData.id_pais}
            onChange={handleChange}
            required
          >
            <option value={1}>EEUU</option>
            <option value={2}>México</option>
            <option value={3}>Guatemala</option>
            <option value={4}>El Salvador</option>
            <option value={5}>España</option>
          </Form.Select>
        </Form.Group>

        <Row>
          <Col md={3}>
            <Form.Group className="mb-3">
              <Form.Label>Código</Form.Label>
              <Form.Select
                name="id_extension"
                value={formData.id_extension}
                onChange={handleChange}
              >
                <option value={1}>+1</option>
                <option value={2}>+52</option>
                <option value={3}>+502</option>
                <option value={4}>+503</option>
                <option value={5}>+34</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={9}>
            <Form.Group className="mb-3">
              <Form.Label>Número de Teléfono *</Form.Label>
              <Form.Control
                type="tel"
                name="numero"
                value={formData.numero}
                onChange={handleChange}
                placeholder="Ej: 12345678"
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="d-flex justify-content-end mt-4">
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Guardando...
              </>
            ) : (
              'Guardar Cambios'
            )}
          </Button>
        </div>
      </Form>

      {/* Información adicional */}
      {userProfile && (
        <Card className="mt-4">
          <Card.Header>
            <h5 className="mb-0">Información de la Cuenta</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <p><strong>Fecha de Registro:</strong> {userProfile.fecha_registro ? new Date(userProfile.fecha_registro).toLocaleDateString() : 'No disponible'}</p>
                <p><strong>Estado:</strong> <span className={`badge ${userProfile.activo ? 'bg-success' : 'bg-danger'}`}>
                  {userProfile.activo ? 'Activo' : 'Inactivo'}
                </span></p>
              </Col>
              <Col md={6}>
                <p><strong>Última Actualización:</strong> {userProfile.fecha_actualizacion ? new Date(userProfile.fecha_actualizacion).toLocaleDateString() : 'No disponible'}</p>
                <p><strong>País:</strong> {userProfile.pais}</p>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}