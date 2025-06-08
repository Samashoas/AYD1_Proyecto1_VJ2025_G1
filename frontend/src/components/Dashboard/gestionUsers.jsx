import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuten } from '../FuncSistemas/Auten';
import { Form, Button, Alert, Badge } from 'react-bootstrap';

export default function GestionUsers() {
const { user, isAdmin, logout } = useAuten();
const navigate = useNavigate();
const [users, setUsers] = useState([]);
const [editUser, setEditUser] = useState(null);
const [formData, setFormData] = useState({
name: '',
username: '',
email: '',
password: '',
country: '',
phoneCode: '+502',
phoneNumber: '',
role: 'user',
permissions: ['view_profile'],
isActive: true // Nuevo campo para estado del usuario
});
const [showModal, setShowModal] = useState(false);
const [error, setError] = useState('');
const [success, setSuccess] = useState('');

// Cargar usuarios del localStorage
useEffect(() => {
loadUsers();
}, []);

const loadUsers = () => {
try {
const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
// Asegurarse que cada usuario tenga el campo suscripciones
const usersWithSubscriptions = storedUsers.map(user => ({
    ...user,
    suscripciones: user.suscripciones || []
}));
localStorage.setItem('users', JSON.stringify(usersWithSubscriptions));
setUsers(usersWithSubscriptions);
} catch (error) {
console.error('Error loading users:', error);
setError('Error al cargar los usuarios');
}
};

const handleInputChange = (e) => {
const { name, value, type, checked } = e.target;
setFormData({
    ...formData,
    [name]: type === 'checkbox' ? checked : value
});
};

const handleRoleChange = (e) => {
const role = e.target.value;
setFormData({
    ...formData,
    role,
    permissions: role === 'admin' ? ['manage_users', 'view_reports'] : ['view_profile'],
    isActive: role === 'admin' ? true : formData.isActive // Los admins siempre están activos
});
};

const handleToggleActive = (userToToggle) => {
if (userToToggle.role === 'admin') {
    setError('No puedes desactivar un administrador');
    return;
}

if (userToToggle.id === user.id) {
    setError('No puedes desactivarte a ti mismo');
    return;
}

try {
    const updatedUsers = users.map(u => 
    u.id === userToToggle.id ? { ...u, isActive: !u.isActive } : u
    );
    
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    loadUsers();
    setSuccess(`Usuario ${userToToggle.isActive ? 'desactivado' : 'activado'} correctamente`);
} catch (error) {
    setError('Error al cambiar el estado del usuario');
}
};

const handleSubmit = async (e) => {
e.preventDefault();
setError('');
setSuccess('');

try {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    let updatedUsers;

    if (editUser) {
    // Editar usuario existente
    if (formData.email !== editUser.email && users.some(u => u.email === formData.email && u.id !== editUser.id)) {
        throw new Error('El correo electrónico ya está registrado');
    }

    if (formData.username !== editUser.username && users.some(u => u.username === formData.username && u.id !== editUser.id)) {
        throw new Error('El nombre de usuario ya está en uso');
    }

    updatedUsers = users.map(u => 
        u.id === editUser.id ? { 
        ...u,
        ...formData,
        // Mantener la contraseña original si no se cambió
        password: formData.password || u.password,
        phone: `${formData.phoneCode}${formData.phoneNumber}`,
        isActive: formData.role === 'admin' ? true : formData.isActive // Asegurar que admin siempre esté activo
        } : u
    );
    
    // Si estamos editando nuestro propio usuario, actualizar la sesión
    if (editUser.id === user.id) {
        const updatedUser = updatedUsers.find(u => u.id === editUser.id);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // Si cambiamos nuestro propio rol, cerrar sesión
        if (updatedUser.role !== user.role) {
        setTimeout(() => {
            alert('Tu rol ha cambiado. Por favor inicia sesión nuevamente.');
            logout();
        }, 1000);
        }
    }

    setSuccess('Usuario actualizado correctamente');
    } else {
    // Crear nuevo usuario
    if (users.some(u => u.email === formData.email)) {
        throw new Error('El correo electrónico ya está registrado');
    }
    if (users.some(u => u.username === formData.username)) {
        throw new Error('El nombre de usuario ya está en uso');
    }
    if (!formData.password) {
        throw new Error('La contraseña es requerida');
    }

    const newUser = {
        ...formData,
        id: Date.now().toString(),
        phone: `${formData.phoneCode}${formData.phoneNumber}`,
        createdAt: new Date().toISOString(),
        isActive: true // Nuevos usuarios siempre activos
    };

    updatedUsers = [...users, newUser];
    setSuccess('Usuario creado correctamente');
    }

    localStorage.setItem('users', JSON.stringify(updatedUsers));
    loadUsers();
    setTimeout(() => {
    setShowModal(false);
    resetForm();
    }, 1500);
} catch (error) {
    setError(error.message);
}
};

const handleEdit = (userToEdit) => {
setEditUser(userToEdit);
setFormData({
    name: userToEdit.name,
    username: userToEdit.username,
    email: userToEdit.email,
    password: '',
    country: userToEdit.country || '',
    phoneCode: userToEdit.phoneCode || '+502',
    phoneNumber: userToEdit.phoneNumber || '',
    role: userToEdit.role || 'user',
    permissions: userToEdit.permissions || ['view_profile'],
    isActive: userToEdit.isActive !== false // Default true si no existe
});
setShowModal(true);
};

const handleDelete = (userId) => {
if (userId === user.id) {
    setError('No puedes eliminarte a ti mismo');
    return;
}

if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
    try {
    const updatedUsers = users.filter(u => u.id !== userId);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    loadUsers();
    setSuccess('Usuario eliminado correctamente');
    } catch (error) {
    setError('Error al eliminar el usuario');
    }
}
};

const resetForm = () => {
setFormData({
    name: '',
    username: '',
    email: '',
    password: '',
    country: '',
    phoneCode: '+502',
    phoneNumber: '',
    role: 'user',
    permissions: ['view_profile'],
    isActive: true
});
setEditUser(null);
};

if (!isAdmin()) {
navigate('/');
return null;
}

return (
<div className="container py-4">
    <div className="d-flex justify-content-between align-items-center mb-4">
    <h1>Gestión de Usuarios</h1>
    <button 
        className="btn btn-primary"
        onClick={() => {
        resetForm();
        setShowModal(true);
        }}
    >
        <i className="bi bi-plus-circle me-2"></i>
        Nuevo Usuario
    </button>
    </div>

    {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
    {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

    <div className="table-responsive">
    <table className="table table-striped table-hover">
        <thead>
        <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Usuario</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Registro</th>
            <th>Acciones</th>
        </tr>
        </thead>
        <tbody>
        {users.map((usr) => (
            <tr key={usr.id} className={!usr.isActive ? 'table-secondary' : ''}>
            <td>{usr.id}</td>
            <td>{usr.name}</td>
            <td>{usr.username}</td>
            <td>{usr.email}</td>
            <td>
                <Badge bg={usr.role === 'admin' ? 'danger' : 'primary'}>
                {usr.role === 'admin' ? 'Administrador' : 'Usuario'}
                </Badge>
            </td>
            <td>
                <Badge bg={usr.isActive ? 'success' : 'secondary'}>
                {usr.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
            </td>
            <td>
                {new Date(usr.createdAt).toLocaleDateString()}
            </td>
            <td>
                <button 
                className="btn btn-sm btn-warning me-2"
                onClick={() => handleEdit(usr)}
                >
                <i className="bi bi-pencil"></i> Editar
                </button>
                <button 
                className="btn btn-sm btn-danger me-2"
                onClick={() => handleDelete(usr.id)}
                disabled={usr.id === user.id}
                >
                <i className="bi bi-trash"></i> Eliminar
                </button>
                <button 
                className={`btn btn-sm ${usr.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                onClick={() => handleToggleActive(usr)}
                disabled={usr.role === 'admin' || usr.id === user.id}
                >
                <i className={`bi ${usr.isActive ? 'bi-eye-slash' : 'bi-eye'}`}></i> {usr.isActive ? 'Desactivar' : 'Activar'}
                </button>
            </td>
            </tr>
        ))}
        </tbody>
    </table>
    </div>

    {/* Modal para crear/editar usuarios */}
    {showModal && (
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-lg">
        <div className="modal-content">
            <div className="modal-header">
            <h5 className="modal-title">
                {editUser ? 'Editar Usuario' : 'Nuevo Usuario'}
            </h5>
            <button 
                type="button" 
                className="btn-close"
                onClick={() => {
                setShowModal(false);
                resetForm();
                }}
            ></button>
            </div>
            <div className="modal-body">
            <form onSubmit={handleSubmit}>
                <div className="row">
                <div className="col-md-6">
                    <Form.Group controlId="formName" className="mb-3">
                    <Form.Label>Nombre completo</Form.Label>
                    <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                    />
                    </Form.Group>
                </div>
                <div className="col-md-6">
                    <Form.Group controlId="formUsername" className="mb-3">
                    <Form.Label>Nombre de usuario</Form.Label>
                    <Form.Control
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                        disabled={!!editUser}
                    />
                    </Form.Group>
                </div>
                </div>

                <div className="row">
                <div className="col-md-6">
                    <Form.Group controlId="formEmail" className="mb-3">
                    <Form.Label>Correo electrónico</Form.Label>
                    <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={!!editUser}
                    />
                    </Form.Group>
                </div>
                <div className="col-md-6">
                    <Form.Group controlId="formPassword" className="mb-3">
                    <Form.Label>
                        {editUser ? 'Nueva Contraseña (dejar en blanco para no cambiar)' : 'Contraseña'}
                    </Form.Label>
                    <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required={!editUser}
                    />
                    </Form.Group>
                </div>
                </div>

                <div className="row">
                <div className="col-md-6">
                    <Form.Group controlId="formCountry" className="mb-3">
                    <Form.Label>País</Form.Label>
                    <Form.Select 
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        required
                    >
                        <option value="">Selecciona un país</option>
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
                </div>
                <div className="col-md-6">
                    <Form.Group controlId="formPhone" className="mb-3">
                    <Form.Label>Teléfono</Form.Label>
                    <div className="input-group">
                        <Form.Select 
                        name="phoneCode"
                        value={formData.phoneCode}
                        onChange={handleInputChange}
                        style={{ maxWidth: '120px' }}
                        >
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
                        {/* Otros códigos de país */}
                        </Form.Select>
                        <Form.Control
                        type="tel"
                        name="phoneNumber"
                        placeholder="Número"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        required
                        />
                    </div>
                    </Form.Group>
                </div>
                </div>

                <div className="row">
                <div className="col-md-6">
                    <Form.Group controlId="formRole" className="mb-3">
                    <Form.Label>Rol</Form.Label>
                    <Form.Select
                        name="role"
                        value={formData.role}
                        onChange={handleRoleChange}
                        required
                    >
                        <option value="user">Usuario</option>
                        <option value="admin">Administrador</option>
                    </Form.Select>
                    </Form.Group>
                </div>
                <div className="col-md-6">
                    <Form.Group controlId="formIsActive" className="mb-3">
                    <Form.Label>Estado</Form.Label>
                    <div className="form-check form-switch">
                        <Form.Check
                        type="switch"
                        id="active-switch"
                        label={formData.isActive ? 'Activo' : 'Inactivo'}
                        name="isActive"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({
                            ...formData,
                            isActive: e.target.checked
                        })}
                        disabled={formData.role === 'admin'} // No se puede desactivar admins
                        />
                    </div>
                    </Form.Group>
                </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                    setShowModal(false);
                    resetForm();
                    }}
                >
                    Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                    {editUser ? 'Guardar Cambios' : 'Crear Usuario'}
                </button>
                </div>
            </form>
            </div>
        </div>
        </div>
    </div>
    )}
</div>
);
}