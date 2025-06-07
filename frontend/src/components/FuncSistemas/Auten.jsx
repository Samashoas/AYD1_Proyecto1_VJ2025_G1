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
    const phoneExists = users.some(u => u.phone === `${phoneCode}${phoneNumber}`)

    if (emailExists) throw new Error('El correo ya está registrado')
    if (usernameExists) throw new Error('El nombre de usuario ya existe')
    if (phoneExists) throw new Error('El número de teléfono ya está registrado')

    // Obtener y actualizar el último ID usado
    let lastId = parseInt(localStorage.getItem('lastUserId'), 10)
    if (isNaN(lastId)) lastId = 0
    const newId = lastId + 1
    localStorage.setItem('lastUserId', newId.toString())

    // Crear nuevo usuario
    const newUser = {
      id: newId,
      name,
      username,
      email,
      password,
      country,
      phoneCode,
      phoneNumber,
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

      if (user.isActive === false) {// Verificar si la cuenta está desactivada
        throw new Error('Tu cuenta está desactivada. Contacta al administrador.');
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

  const updateUser = async (updatedUserData) => {
    setLoading(true)
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      
      // Verificar duplicados (excepto para el usuario actual)
      const emailExists = users.some(u => 
        u.email === updatedUserData.email && u.id !== user.id
      )
      const usernameExists = users.some(u => 
        u.username === updatedUserData.username && u.id !== user.id
      )
      const phoneExists = users.some(u => 
        u.phone === `${updatedUserData.phoneCode}${updatedUserData.phoneNumber}` && 
        u.id !== user.id
      )

      if (emailExists) throw new Error('El correo ya está en uso por otro usuario')
      if (usernameExists) throw new Error('El nombre de usuario ya está en uso')
      if (phoneExists) throw new Error('El número de teléfono ya está registrado')

      // Actualizar usuario en la lista
      const updatedUsers = users.map(u => 
        u.id === user.id ? { ...u, ...updatedUserData } : u
      )

      // Guardar cambios
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      localStorage.setItem('user', JSON.stringify(updatedUserData))
      setUser(updatedUserData)

      return true
    } catch (error) {
      console.error('Update user error:', error)
      throw error
    } finally {
      setLoading(false)
    }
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
      updateUser,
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