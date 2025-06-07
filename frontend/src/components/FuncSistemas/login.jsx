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
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    try {
      const loginSuccess = await login(email, password)
      
      if (loginSuccess) {
        setSuccess('¡Inicio de sesión exitoso! Redirigiendo...')
        // Redirigir según el tipo de usuario después de un breve retraso
        setTimeout(() => {
          if (email === 'admin@gmail.com') {
            navigate('/admin/dashboard')
          } else {
            navigate('/dashboard')
          }
        }, 1500)
      } else {
        setError('Credenciales incorrectas. Usa admin@gmail.com con contraseña 123456')
      }
    } catch (err) {
      if (err.message.includes('desactivada')) {
      setError(
        <>
          <strong>Cuenta desactivada</strong>
          <p className="mb-0">Contacta al administrador para reactivar tu acceso.</p>
        </>
      )
      } else {
      setError('Ocurrió un error al intentar iniciar sesión. Por favor, inténtalo de nuevo.')
      }
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2 className="text-center mb-4">Iniciar Sesión</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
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

// Made
// I need to implemnent a user management system where the admin can create, edit, and delete users  <-  this is a new view



// ToDo in Admin  

// Implemnt a subscription management system where the admin can create, edit, and delete subscriptions <-  this is a new view

// Esta parte no me la se en ingles asi que en español, necesito que se pueda filtrar por estado, tipo de servicio o fecha de vencimiento

// Implement a mangement system for services avilable in the system where the admin can create, edit, delete services 

// Edit services should have a category, description, price, and duration <-  this is a new view

// Create a Panel control for the admin where he can see graphs of the users, subscriptions, and services <-  this is a new view

// all of this should be done tomorrow, so please make sure to implement it correctly and with the best practices in mind


