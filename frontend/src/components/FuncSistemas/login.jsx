import { useState } from 'react'
import { Form, Button, Alert, Spinner } from 'react-bootstrap'
import { useAuten } from './Auten'
import { Link, useNavigate } from 'react-router-dom'

export default function Login() {
  const { login, loading } = useAuten()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    
    if (login(email, password)) {
      // Redirigir según el tipo de usuario
      if (email === 'admin@gmail.com') {
        navigate('/admin/dashboard')
      } else {
        navigate('/dashboard')
      }
    } else {
      setError('Credenciales incorrectas. Usa admin@gmail.com con contraseña 123456')
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2 className="text-center mb-4">Iniciar Sesión</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            placeholder="ejemplo@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100" disabled={loading}>
          {loading ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
              />
              <span className="ms-2">Ingresando...</span>
            </>
          ) : (
            'Ingresar'
          )}
        </Button>
      </Form>

      <div className="text-center mt-3">
        <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
        <p className="mt-2">
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </div>
    </div>
  )
}