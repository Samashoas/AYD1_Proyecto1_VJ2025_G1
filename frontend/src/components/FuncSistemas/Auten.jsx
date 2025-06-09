import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export const AutenContext = createContext()

export function AutenProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [paises, setPaises] = useState([])
  const [extensiones, setExtensiones] = useState([])
  const [dataLoaded, setDataLoaded] = useState(false)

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
    // Mapeo de países a IDs (ajusta según tus datos reales)
      const paisesMap = {
        'EEUU': 1,
        'El Salvador': 2,
        'Mexico': 3,
        'Guatemala': 4,
        'España': 5,
        // Añade más países según necesites
      };
      
      // Mapeo de códigos telefónicos a IDs de extensión
      const extensionesMap = {
        '+1': 1,
        '+52': 3,
        '+502': 4,
        '+503': 2,
        '+34': 5,
        // Añade más códigos según necesites
      };
      const id_pais = paisesMap[country] || 1; // Valor por defecto si no se encuentra
      const id_extension = extensionesMap[phoneCode] || 1; // Valor por defecto si no se encuentra
      
    
    if (!id_pais || !id_extension) {
      throw new Error('País o código telefónico no válido');
    }

    if (!email.includes('@')) {
      throw new Error('El correo electrónico no es válido')
    }

    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres')
    }

    // Preparar datos para el backend
    const userData = {
      nombre_completo: name,
      nombre_usuario: username,
      correo: email,
      password: password,
      id_pais: id_pais,
      numero: phoneNumber,
      id_extension: id_extension
    };

    const response = await axios.post(`${API_URL}/api/register`, userData);
    
    if (response.status === 201) {
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Registration error:', error);
        if (error.response && error.response.data && error.response.data.error) {
          throw new Error(error.response.data.error);
        }
        throw error;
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
      loading,
      paises,         // Exponer los países al contexto
      extensiones,    // Exponer las extensiones al contexto
      dataLoaded      // Indica si los datos maestros están cargados
    }}>
      {children}
    </AutenContext.Provider>
  );
}

export const useAuten = () => {
  const context = useContext(AutenContext)
  if (!context) {
    throw new Error('useAuten debe usarse dentro de AutenProvider')
  }
  return context
}

