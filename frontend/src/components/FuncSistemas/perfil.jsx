import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuten } from "./Auten";
import { Button, Form, Alert, Spinner, Row, Col } from 'react-bootstrap';

// Lista completa de países y códigos
const countries = [
  { name: 'Argentina', code: '+54' },
  { name: 'Bolivia', code: '+591' },
  { name: 'Brasil', code: '+55' },
  { name: 'Chile', code: '+56' },
  { name: 'Colombia', code: '+57' },
  { name: 'Costa Rica', code: '+506' },
  { name: 'Cuba', code: '+53' },
  { name: 'Ecuador', code: '+593' },
  { name: 'El Salvador', code: '+503' },
  { name: 'Guatemala', code: '+502' },
  { name: 'Honduras', code: '+504' },
  { name: 'México', code: '+52' },
  { name: 'Nicaragua', code: '+505' },
  { name: 'Panamá', code: '+507' },
  { name: 'Paraguay', code: '+595' },
  { name: 'Perú', code: '+51' },
  { name: 'Puerto Rico', code: '+1' },
  { name: 'República Dominicana', code: '+1' },
  { name: 'Uruguay', code: '+598' },
  { name: 'Venezuela', code: '+58' },
  { name: 'Alemania', code: '+49' },
  { name: 'Austria', code: '+43' },
  { name: 'Bélgica', code: '+32' },
  { name: 'España', code: '+34' },
  { name: 'Francia', code: '+33' },
  { name: 'Italia', code: '+39' },
  { name: 'Portugal', code: '+351' },
  { name: 'Reino Unido', code: '+44' },
  { name: 'Suiza', code: '+41' },
  { name: 'Estados Unidos', code: '+1' }
];

export default function Perfil() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuten();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [usersList, setUsersList] = useState([]);
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
    phoneCode: '+54', // Valor por defecto Argentina
    phoneNumber: ''
  });

  // Cargar datos del usuario y lista de usuarios al montar el componente
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        username: user.username || '',
        email: user.email || '',
        password: '',
        confirmPassword: '',
        country: user.country || '',
        phoneCode: user.phoneCode || '+54',
        phoneNumber: user.phoneNumber || ''
      });
    }

    // Obtener lista de usuarios desde localStorage
    const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
    setUsersList(storedUsers);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Cuando selecciona un país, actualizar automáticamente el código de teléfono
  const handleCountryChange = (e) => {
    const countryName = e.target.value;
    const selectedCountry = countries.find(c => c.name === countryName);
    
    setFormData(prev => ({
      ...prev,
      country: countryName,
      phoneCode: selectedCountry ? selectedCountry.code : '+54'
    }));
  };

  const validateForm = () => {
    // Validar que todos los campos obligatorios estén completos
    if (!formData.name || !formData.username || !formData.email || !formData.country) {
      setError('Por favor complete todos los campos obligatorios');
      return false;
    }

    // Validar contraseña si se está cambiando
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Por favor ingrese un email válido');
      return false;
    }

    // Validar que el email no esté en uso por otro usuario
    const emailInUse = usersList.some(u => 
      u.email === formData.email && u.username !== user.username
    );
    if (emailInUse) {
      setError('Este correo electrónico ya está en uso');
      return false;
    }

    // Validar que el nombre de usuario no esté en uso
    const usernameInUse = usersList.some(u => 
      u.username === formData.username && u.username !== user.username
    );
    if (usernameInUse) {
      setError('Este nombre de usuario ya está en uso');
      return false;
    }

    // Validar número de teléfono si se proporciona
    if (formData.phoneNumber) {
      const phoneRegex = /^[0-9]{7,15}$/;
      if (!phoneRegex.test(formData.phoneNumber)) {
        setError('Número de teléfono inválido (solo números, 7-15 dígitos)');
        return false;
      }

      // Validar que el número no esté en uso
      const phoneInUse = usersList.some(u => 
        u.phoneCode === formData.phoneCode && 
        u.phoneNumber === formData.phoneNumber && 
        u.username !== user.username
      );
      if (phoneInUse) {
        setError('Este número de teléfono ya está registrado');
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
      // Preparar datos para actualizar
      const updatedUser = {
        ...user,
        name: formData.name,
        username: formData.username,
        email: formData.email,
        country: formData.country,
        phoneCode: formData.phoneCode,
        phoneNumber: formData.phoneNumber,
        phone: `${formData.phoneCode}${formData.phoneNumber}`
      };

      // Si se proporcionó nueva contraseña, actualizarla
      if (formData.password) {
        updatedUser.password = formData.password;
      }

      // Actualizar usuario
      await updateUser(updatedUser);
      
      setSuccess('Perfil actualizado correctamente');
      setTimeout(() => {
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    }, 1500);
    } catch (err) {
      setError('Error al actualizar el perfil: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: '800px' }}>
      <h2 className="mb-4">Mi Perfil</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre Completo *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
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
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3">
          <Form.Label>Correo Electrónico *</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </Form.Group>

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
          <Form.Label>País de Residencia *</Form.Label>
          <Form.Select
            name="country"
            value={formData.country}
            onChange={handleCountryChange}
            required
          >
            <option value="">Seleccione un país</option>
            {countries.map(country => (
              <option key={country.name} value={country.name}>{country.name}</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Row>
          <Col md={3}>
            <Form.Group className="mb-3">
              <Form.Label>Código de País</Form.Label>
              <Form.Select
                name="phoneCode"
                value={formData.phoneCode}
                onChange={handleChange}
              >
                {countries.map(country => (
                  <option key={country.code} value={country.code}>
                    {country.name} ({country.code})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={9}>
            <Form.Group className="mb-3">
              <Form.Label>Número de Teléfono</Form.Label>
              <Form.Control
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="Ej: 5551234567"
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="d-flex justify-content-between mt-4">
          <Button variant="danger" onClick={logout}>
            Cerrar Sesión
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" />
                <span className="ms-2">Guardando...</span>
              </>
            ) : 'Guardar Cambios'}
          </Button>
        </div>
      </Form>
    </div>
  );
}