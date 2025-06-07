// este código es un componente de React que permite a los usuarios recuperar su contraseña olvidada.
import { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulación de envío de correo
    setMessage(`Se envió un link de recuperación a ${email} (simulado)`);
  };

  return (
    <Form onSubmit={handleSubmit}>
      {message && <Alert variant="success">{message}</Alert>}
      <Form.Group className="mb-3">
        <Form.Label>Email</Form.Label>
        <Form.Control 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />
      </Form.Group>
      <Button variant="primary" type="submit">Enviar Link</Button>
      <Link to="/login" className="ms-3">Volver al Login</Link>
    </Form>
  );
}// esto 