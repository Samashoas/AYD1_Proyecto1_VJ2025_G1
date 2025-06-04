import { useState } from 'react'
import { Form, Button, Alert } from 'react-bootstrap'
import { useAuten } from './Auten'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const { login } = useAuten()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email && password && name) {
      if (login(email, password)) {
        navigate('/dashboard')
      } else {
        setError('Error al registrar. Intenta con otro correo.')
      }
    } else {
      setError('Todos los campos son requeridos')
    }
  }

  return (
    <div className="auth-container" style={{ maxWidth: '400px', margin: 'auto', marginTop: '50px' }}>
      <h2 className="mb-4 text-center">Registro</h2>
      <Form onSubmit={handleSubmit}>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group controlId="formName" className="mb-3">
          <Form.Label>Nombre</Form.Label>
          <Form.Control
            type="text"
            placeholder="Ingresa tu nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
