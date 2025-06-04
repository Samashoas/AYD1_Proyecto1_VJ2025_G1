import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuten } from './components/FuncSistemas/Auten'
import Login from './components/FuncSistemas/login'
import Register from './components/FuncSistemas/register'
import Dashboard from './components/Dashboard/dashboard'
import Perfil from './components/FuncSistemas/perfil'
import ContraOlvidada from './components/FuncSistemas/contraolvidada'

export default function App() {
  const { user } = useAuten()

  return (
    <Routes>
      <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ContraOlvidada />} />
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/profile" element={user ? <Perfil /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}