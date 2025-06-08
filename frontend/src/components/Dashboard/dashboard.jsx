import { useAuten } from '../FuncSistemas/Auten'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { user, logout, isAdmin } = useAuten()
  const navigate = useNavigate()

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Bienvenido, {user?.name}</h1>
        <button 
          onClick={logout}
          className="btn btn-danger"
        >
          Cerrar sesión
        </button>
      </div>

      <div className="card p-4">
        {isAdmin() ? (
          <AdminPanel navigate={navigate} />
        ) : (
          <UserPanel navigate={navigate} />
        )}
      </div>
    </div>
  )
}

// Componente para el panel de administrador
function AdminPanel({ navigate }) {
  return (
    <div className="admin-panel">
      <h2 className="mb-4">Panel de Administración</h2>
      <p className="text-muted mb-4">Tienes acceso completo al sistema</p>
      
      <div className="d-flex flex-wrap gap-3">
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/gestionUsers')}
        >
          <i className="bi bi-people-fill me-2"></i>
          Gestionar Usuarios
        </button>

        <button 
          className="btn btn-warning"
          onClick={() => navigate('/suscripciones')}
        >
          <i className="bi bi-card-checklist me-2"></i>
          Gestionar Suscripciones
        </button>

        <button 
          className="btn btn-info"
          onClick={() => navigate('/servicios')}
        >
          <i className="bi bi-box-seam me-2"></i>
          Servicios Disponibles
        </button>

        <button 
          className="btn btn-dark"
          onClick={() => navigate('/panelControl')}
        >
          <i className="bi bi-speedometer2 me-2"></i>
          Panel de Control
        </button>

        <button 
          className="btn btn-primary"
          onClick={() => navigate('/reports')}
        >
          <i className="bi bi-graph-up me-2"></i>
          Ver Reportes
        </button>

        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/system-settings')}
        >
          <i className="bi bi-gear-fill me-2"></i>
          Configuración del Sistema
        </button>
      </div>
    </div>
  )
}

// Componente para el panel de usuario normal
function UserPanel({ navigate }) {
  return (
    <div className="user-panel">
      <h2 className="mb-4">Mi Panel de Usuario</h2>
      <p className="text-muted mb-4">Gestión de tu cuenta personal</p>
      
      <div className="d-flex flex-wrap gap-3">
        <button
          className="btn btn-primary"
          onClick={() => navigate('/profile')}
        >
          <i className="bi bi-person-fill me-2"></i>
          Mi Perfil
        </button>
        
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/my-settings')}
        >
          <i className="bi bi-sliders me-2"></i>
          Notificaciones
        </button>
        
        <button
          className="btn btn-success"
          onClick={() => navigate('/my-activity')}
        >
          <i className="bi bi-activity me-2"></i>
          Seguimiento de gastos
        </button>
        
        <button
          className="btn btn-info"
          onClick={() => navigate('/explorar-servicios')}
        >
          <i className="bi bi-search me-2"></i>
          Exploración y suscripción a servicios
        </button>
        
        <button
          className="btn btn-warning"
          onClick={() => navigate('/mis-suscripciones')}
        >
          <i className="bi bi-card-checklist me-2"></i>
          Gestión de suscripciones
        </button>
        
        
        
        <button
          className="btn btn-dark"
          onClick={() => navigate('/metodos-pago')}
        >
          <i className="bi bi-credit-card me-2"></i>
          Métodos de pago
        </button>
        
      </div>
    </div>
  )
}