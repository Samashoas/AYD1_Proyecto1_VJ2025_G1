import { createContext, useContext, useState, useEffect } from 'react'

export const AutenContext = createContext()

export function AutenProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('user')
      }
    }
  }, [])

const register = async (name, username, email, password, country, phoneCode, phoneNumber) => {
  setLoading(true)
  try {
    // Obtener usuarios existentes
    let users
    try {
      const storedUsers = localStorage.getItem('users')
      const parsed = JSON.parse(storedUsers)
      users = Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.error('Error reading users:', error)
      users = []
    }

    // Validaciones
    if (!email.includes('@')) {
      throw new Error('El correo electrónico no es válido')
    }

    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres')
    }

    // Verificar duplicados
    const emailExists = users.some(u => u.email === email)
    const usernameExists = users.some(u => u.username === username)

    if (emailExists) throw new Error('El correo ya está registrado')
    if (usernameExists) throw new Error('El nombre de usuario ya existe')

    // Crear nuevo usuario
    const newUser = {
      id: Date.now().toString(),
      name,
      username,
      email,
      password,
      country,
      phone: `${phoneCode}${phoneNumber}`,
      role: 'user',
      permissions: ['view_profile'],
      createdAt: new Date().toISOString()
    }

    // Guardar nuevo usuario
    users.push(newUser)
    localStorage.setItem('users', JSON.stringify(users))
    localStorage.setItem('user', JSON.stringify(newUser))
    setUser(newUser)

    return true
  } catch (error) {
    console.error('Registration error:', error)
    throw error
  } finally {
    setLoading(false)
  }
}


  const login = (email, password) => {
    setLoading(true)
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const user = users.find(u => u.email === email && u.password === password)
      
      if (!user) {
        // Acceso de admin demo
        if (email === 'admin@gmail.com' && password === '123456') {
          const adminUser = {
            id: 'admin-001',
            email: 'admin@gmail.com',
            name: 'Administrador',
            role: 'admin',
            permissions: ['manage_users', 'view_reports'],
            lastLogin: new Date().toISOString()
          }
          setUser(adminUser)
          localStorage.setItem('user', JSON.stringify(adminUser))
          return true
        }
        throw new Error('Credenciales incorrectas')
      }

      setUser(user)
      localStorage.setItem('user', JSON.stringify(user))
      return true
    } catch (error) {
      console.error('Login error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  const isAdmin = () => user?.role === 'admin'
  const hasPermission = (permission) => 
    user?.permissions?.includes(permission) || isAdmin()

  return (
    <AutenContext.Provider value={{ 
      user, 
      login, 
      logout, 
      register,
      isAdmin, 
      hasPermission,
      loading 
    }}>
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