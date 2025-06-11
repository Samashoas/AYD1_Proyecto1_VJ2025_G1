import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuten } from './components/FuncSistemas/Auten'
import Login from './components/FuncSistemas/login'
import Register from './components/FuncSistemas/register'
import Dashboard from './components/Dashboard/dashboard'
import Perfil from './components/FuncSistemas/perfil'
import ContraOlvidada from './components/FuncSistemas/contraolvidada'
import GestionUsers from './components/Dashboard/gestionUsers'
import GestionSuscripciones from './services/supscripciones' 
import Servicios from './services/servicios'
import UsuarioSus from './pages/usuariosus' 
import Pcontrol from './pages/pcontrol'
import Esuscripciones from './services/Esuscripciones'
import Notificaciones from './services/Notificaciones'
import MetodosPago from './services/MetodosPago'
import Seguimiento from './services/seguimiento'
import Reports from './components/reportes'

export default function App() {
  const { user, isAdmin } = useAuten()

  return (
    <Routes>
      <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ContraOlvidada />} />
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/profile" element={user ? <Perfil /> : <Navigate to="/login" />} />
      <Route 
        path="/admin/users" 
        element={
          user && isAdmin() ? <GestionUsers /> : <Navigate to="/dashboard" />
        } 
      />
      <Route 
        path="/admin/subscriptions" 
        element={
          user && isAdmin() ? <GestionSuscripciones /> : <Navigate to="/dashboard" />
        } 
      />
      <Route 
        path="/admin/services" 
        element={
          user && isAdmin() ? <Servicios /> : <Navigate to="/dashboard" />
        } 
      />
      <Route 
        path="/reports" 
        element={
          user && isAdmin() ? <Reports /> : <Navigate to="/dashboard" />
        } 
      />
      <Route 
      path="/mis-suscripciones" 
      element={
        user && !isAdmin() ? <UsuarioSus /> : <Navigate to="/login" />
      }
      />
      <Route
        path="/panel-control" 
        element={
          user && isAdmin() ? <Pcontrol /> : <Navigate to="/dashboard" />
        }
      />
      <Route 
        path="/esuscripciones" 
        element={
          user && !isAdmin() ? <Esuscripciones /> : <Navigate to="/dashboard" />
        }
      />
      <Route 
        path="/notificaciones" 
        element={
          user ? <Notificaciones /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/metodos-pago" 
        element={
          user ? <MetodosPago /> : <Navigate to="/login" />
        }
      />

      <Route
        path="/seguimiento" 
        element={
          user ? <Seguimiento /> : <Navigate to="/login" />
        }
      />

      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />

      
    </Routes>
  )
}
