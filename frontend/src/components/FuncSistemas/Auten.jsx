import { createContext, useContext, useState, useEffect } from 'react'

export const AutenContext = createContext()

export function AutenProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser)
      setUser(parsedUser)
    }
  }, [])

  const login = (email, password) => {
    // Solo permitir acceso si la contraseña es correcta
    if (password !== '123456') {
      return false
    }

    // Crear objeto de usuario
    const userData = {
      email,
      name: email === 'admin@gmail.com' ? 'Administrador' : 'Usuario Normal',
      role: email === 'admin@gmail.com' ? 'admin' : 'user',
      permissions: email === 'admin@gmail.com' 
        ? ['manage_users', 'view_reports'] 
        : ['view_profile'],
      lastLogin: new Date().toISOString()
    }

    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    return true
  }

  const logout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  const isAdmin = () => user?.role === 'admin'
  const hasPermission = (permission) => 
    user?.permissions?.includes(permission) || isAdmin()

  return (
    <AutenContext.Provider value={{ user, login, logout, isAdmin, hasPermission }}>
      {children}
    </AutenContext.Provider>
  )
}

export const useAuten = () => {
  const context = useContext(AutenContext)
  if (!context) {
    throw new Error('useAuten debe usarse dentro de AutenProvider')
  }
  return context
}