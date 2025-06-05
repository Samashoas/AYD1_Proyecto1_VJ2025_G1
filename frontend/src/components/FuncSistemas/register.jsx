import { useState } from 'react'
import { Form, Button, Alert, Row, Col } from 'react-bootstrap'
import { useAuten } from './Auten'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const { register } = useAuten()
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
            <option>Argentina</option>
            <option>Bolivia</option>
            <option>Brasil</option>
            <option>Chile</option>
            <option>Colombia</option>
            <option>Costa Rica</option>
            <option>Cuba</option>
            <option>Ecuador</option>
            <option>El Salvador</option>
            <option>Guatemala</option>
            <option>Honduras</option>
            <option>México</option>
            <option>Nicaragua</option>
            <option>Panamá</option>
            <option>Paraguay</option>
            <option>Perú</option>
            <option>Puerto Rico</option>
            <option>República Dominicana</option>
            <option>Uruguay</option>
            <option>Venezuela</option>
            <option>Alemania</option>
            <option>Austria</option>
            <option>Bélgica</option>
            <option>España</option>
            <option>Francia</option>
            <option>Italia</option>
            <option>Portugal</option>
            <option>Reino Unido</option>
            <option>Suiza</option>
          </Form.Select>
        </Form.Group>

        <Form.Group controlId="formPhone" className="mb-3">
          <Form.Label>Número de teléfono</Form.Label>
          <Row>
            <Col xs={5}>
              <Form.Select value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)}>
                {/* Lista de códigos telefónicos */}
                <option value="+54">Argentina (+54)</option>
                <option value="+591">Bolivia (+591)</option>
                <option value="+55">Brasil (+55)</option>
                <option value="+56">Chile (+56)</option>
                <option value="+57">Colombia (+57)</option>
                <option value="+506">Costa Rica (+506)</option>
                <option value="+53">Cuba (+53)</option>
                <option value="+593">Ecuador (+593)</option>
                <option value="+503">El Salvador (+503)</option>
                <option value="+502">Guatemala (+502)</option>
                <option value="+504">Honduras (+504)</option>
                <option value="+52">México (+52)</option>
                <option value="+505">Nicaragua (+505)</option>
                <option value="+507">Panamá (+507)</option>
                <option value="+595">Paraguay (+595)</option>
                <option value="+51">Perú (+51)</option>
                <option value="+1">Puerto Rico (+1)</option>
                <option value="+1">República Dominicana (+1)</option>
                <option value="+1">Estados Unidos (+1)</option>
                <option value="+598">Uruguay (+598)</option>
                <option value="+58">Venezuela (+58)</option>
                <option value="+49">Alemania (+49)</option>
                <option value="+43">Austria (+43)</option>
                <option value="+32">Bélgica (+32)</option>
                <option value="+34">España (+34)</option>
                <option value="+33">Francia (+33)</option>
                <option value="+44">Reino Unido (+44)</option>
                <option value="+39">Italia (+39)</option>
                <option value="+351">Portugal (+351)</option>
                <option value="+41">Suiza (+41)</option>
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
