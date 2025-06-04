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
          <div className="admin-panel">
            <h2 className="mb-4">Panel de Administrador</h2>
            <div className="d-flex gap-3">
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/manage-users')}
              >
                Gestionar Usuarios
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/reports')}
              >
                Ver Reportes
              </button>
            </div>
          </div>
        ) : (
          <div className="user-panel">
            <h2 className="mb-4">Mi Panel</h2>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/profile')}
            >
              Mi Perfil
            </button>
          </div>
        )}
      </div>
    </div>
  )
}