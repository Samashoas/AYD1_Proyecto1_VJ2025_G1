import { useState } from 'react'
import { Form, Button, Alert, Row, Col } from 'react-bootstrap'
import { useAuten } from './Auten'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const { register, paises, extensiones, dataLoaded } = useAuten()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [country, setCountry] = useState('')
  const [phoneCode, setPhoneCode] = useState('+502')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (name && username && email && password && country && phoneNumber) {
      try {
        // 👉 hay que modifical  LA FUNCIÓN 'register' EN Auten.js para que además de email y password, reciba y procese todos estos datos:
        // name, username, country, phoneCode, phoneNumber

        // En este ejemplo solo se están enviando email y password.
        const result = await register(name, username, email, password, country, phoneCode, phoneNumber)

        // El backend debe validar si el correo o usuario ya existen  y devolver un error específico xD

        if (result) {
          setSuccess('Registro completado correctamente.')
          setTimeout(() => {
            navigate('/login')
          }, 2000)
        } else {
          //  Esto es si el backend devuelve un error, por ejemplo, si el correo ya está en uso
          setError('No se pudo completar el registro. Revisa los datos ingresados.')
        }
      } catch (err) {
        setError('Ocurrió un error al intentar registrar. Intenta nuevamente.')
      }
    } else {
      setError('Todos los campos son requeridos.')
    }
  }

  return (
    <div className="auth-container" style={{ maxWidth: '500px', margin: 'auto', marginTop: '50px' }}>
      <h2 className="mb-4 text-center">Registro</h2>
      <Form onSubmit={handleSubmit}>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Form.Group controlId="formName" className="mb-3">
          <Form.Label>Nombre completo</Form.Label>
          <Form.Control
            type="text"
            placeholder="Ingresa tu nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Form.Group>

        <Form.Group controlId="formUsername" className="mb-3">
          <Form.Label>Usuario</Form.Label>
          <Form.Control
            type="text"
            placeholder="Ingresa un nombre de usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Form.Group>

        <Form.Group controlId="formEmail" className="mb-3">
          <Form.Label>Correo electrónico</Form.Label>
          <Form.Control
            type="email"
            placeholder="Ingresa tu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Form.Group>

        <Form.Group controlId="formPassword" className="mb-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Form.Group>

        <Form.Group controlId="formCountry" className="mb-3">
          <Form.Label>País de residencia</Form.Label>
          <Form.Select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Selecciona tu país</option>
            {/* Lista de países */}
            <option>Estados Unidos</option>
            <option>El Salvador</option>
            <option>España</option>
            <option>Mexico</option>
            <option>Guatemala</option>
          </Form.Select>
        </Form.Group>

        <Form.Group controlId="formPhone" className="mb-3">
          <Form.Label>Número de teléfono</Form.Label>
          <Row>
            <Col xs={5}>
              <Form.Select value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)}>
                {/* Lista de códigos telefónicos */}
                <option value="+1">EEUU (+1)</option>
                <option value="+503">El Salvador (+503)</option>
                <option value="+52">Mexico (+52)</option>
                <option value="+502">Guatemala (+502)</option>
                <option value="+34">España (+34)</option>
              </Form.Select>
            </Col>
            <Col xs={7}>
              <Form.Control
                type="tel"
                placeholder="Número de teléfono"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </Col>
          </Row>
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100">
          Registrarse
        </Button>

        <div className="mt-3 text-center">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </div>
      </Form>
    </div>
  )
}
