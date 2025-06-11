import { useState, useEffect } from 'react';
import { useAuten } from '../FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Badge, Modal, Spinner } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export default function GestionUsers() {
  const { user, isAdmin, logout } = useAuten();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    username: '',
    password: '',
    id_pais: 1,
    telefono: '',
    id_extension: 1,
    verificado: true,
    activo: true,
    habilitado: true
  });
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  useEffect(() => {
    if (isAdmin()) {
      loadUsers();
    }
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Error al cargar los usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const updateData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        correo: formData.email,
        nombre_usuario: formData.username,
        id_pais: parseInt(formData.id_pais),
        numero: formData.telefono,
        id_extension: parseInt(formData.id_extension),
        verificado: formData.verificado ? 1 : 0
      };

      // Solo incluir password si se proporcionó una nueva
      if (formData.password && formData.password.trim() !== '') {
        updateData.password = formData.password;
      }

      await axios.put(`${API_URL}/api/admin/users/${editUser.id}`, updateData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setSuccess('Usuario actualizado exitosamente');
      setShowModal(false);
      resetForm();
      loadUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Error al actualizar el usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (userToToggle) => {
    if (userToToggle.id === user.id) {
      setError('No puedes desactivar tu propia cuenta');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const newStatus = !userToToggle.activo;
      
      await axios.put(`${API_URL}/api/admin/users/${userToToggle.id}/toggle-status`, 
        { activo: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setSuccess(`Usuario ${newStatus ? 'activado' : 'desactivado'} exitosamente`);
      loadUsers();
    } catch (error) {
      console.error('Error toggling user status:', error);
      setError('Error al cambiar el estado del usuario');
    }
  };

  const handleDelete = async (userId) => {
    if (userId === user.id) {
      setError('No puedes eliminar tu propia cuenta');
      return;
    }

    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.')) {
      try {
        const token = localStorage.getItem('token');
        
        await axios.put(`${API_URL}/api/admin/users/${userId}/delete`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        setSuccess('Usuario eliminado exitosamente');
        loadUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        setError('Error al eliminar el usuario');
      }
    }
  };

  const handleEdit = async (userToEdit) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/admin/users/${userToEdit.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const userData = response.data.user;
      setEditUser(userData);
      setFormData({
        nombre: userData.nombre,
        apellido: userData.apellido,
        email: userData.email,
        username: userData.username,
        password: '',
        id_pais: userData.id_pais,
        telefono: userData.telefono,
        id_extension: userData.id_extension,
        verificado: userData.verificado,
        activo: userData.activo,
        habilitado: userData.habilitado
      });
      setShowModal(true);
    } catch (error) {
      console.error('Error loading user details:', error);
      setError('Error al cargar los detalles del usuario');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      username: '',
      password: '',
      id_pais: 1,
      telefono: '',
      id_extension: 1,
      verificado: true,
      activo: true,
      habilitado: true
    });
    setEditUser(null);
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
        <h1>Gestión de Usuarios</h1>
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

      {loading && (
        <div className="text-center my-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </Spinner>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Email</th>
              <th>País</th>
              <th>Teléfono</th>
              <th>Verificado</th>
              <th>Estado</th>
              <th>Habilitado</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((usr) => (
              <tr key={usr.id} className={!usr.habilitado ? 'table-secondary' : ''}>
                <td>{usr.id}</td>
                <td>{usr.nombre} {usr.apellido}</td>
                <td>{usr.username}</td>
                <td>{usr.email}</td>
                <td>{usr.pais}</td>
                <td>{usr.codigo_pais} {usr.telefono}</td>
                <td>
                  <Badge bg={usr.verificado ? 'success' : 'warning'}>
                    {usr.verificado ? 'Verificado' : 'Pendiente'}
                  </Badge>
                </td>
                <td>
                  <Badge bg={usr.activo ? 'success' : 'danger'}>
                    {usr.activo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </td>
                <td>
                  <Badge bg={usr.habilitado ? 'primary' : 'secondary'}>
                    {usr.habilitado ? 'Habilitado' : 'Eliminado'}
                  </Badge>
                </td>
                <td>
                  {new Date(usr.fecha_registro).toLocaleDateString()}
                </td>
                <td>
                  <div className="btn-group" role="group">
                    <Button 
                      size="sm" 
                      variant="warning"
                      onClick={() => handleEdit(usr)}
                      disabled={!usr.habilitado}
                    >
                      Editar
                    </Button>
                    <Button 
                      size="sm" 
                      variant={usr.activo ? 'outline-danger' : 'outline-success'}
                      onClick={() => handleToggleActive(usr)}
                      disabled={usr.id === user.id || !usr.habilitado}
                    >
                      {usr.activo ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="danger"
                      onClick={() => handleDelete(usr.id)}
                      disabled={usr.id === user.id || !usr.habilitado}
                    >
                      Eliminar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal para editar usuario */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Editar Usuario</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Apellido</Form.Label>
                  <Form.Control
                    type="text"
                    name="apellido"
                    value={formData.apellido}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Nombre de Usuario</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label>Nueva Contraseña (dejar en blanco para no cambiar)</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Dejar en blanco para mantener la actual"
              />
            </Form.Group>

            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>País</Form.Label>
                  <Form.Select 
                    name="id_pais"
                    value={formData.id_pais}
                    onChange={handleInputChange}
                    required
                  >
                    <option value={1}>EEUU</option>
                    <option value={2}>México</option>
                    <option value={3}>Guatemala</option>
                    <option value={4}>El Salvador</option>
                    <option value={5}>España</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Teléfono</Form.Label>
                  <div className="input-group">
                    <Form.Select 
                      name="id_extension"
                      value={formData.id_extension}
                      onChange={handleInputChange}
                      style={{ maxWidth: '120px' }}
                    >
                      <option value={1}>+1</option>
                      <option value={2}>+52</option>
                      <option value={3}>+502</option>
                      <option value={4}>+503</option>
                      <option value={5}>+34</option>
                    </Form.Select>
                    <Form.Control
                      type="tel"
                      name="telefono"
                      placeholder="Número"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </Form.Group>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="verificado"
                label="Usuario verificado"
                checked={formData.verificado}
                onChange={handleInputChange}
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}