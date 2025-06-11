import { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Spinner, Button } from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer
} from 'recharts';
import axios from 'axios';
import '../vcss/pcontrol.css';

const API_URL = 'http://127.0.0.1:5000';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const PanelControl = () => {
  const { user, isAdmin, logout } = useAuten();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Estados para las 4 gráficas principales
  const [usersData, setUsersData] = useState([]);
  const [servicesData, setServicesData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [subscriptionsData, setSubscriptionsData] = useState([]);

  useEffect(() => {
    if (isAdmin()) {
      loadAllMetrics();
    }
  }, []);

  const loadAllMetrics = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Authorization': `Bearer ${token}`
      };

      // Cargar las 4 métricas principales
      const [
        usersResponse,
        servicesResponse,
        revenueResponse,
        subscriptionsResponse
      ] = await Promise.all([
        axios.get(`${API_URL}/api/admin/metrics/users-count`, { headers }),
        axios.get(`${API_URL}/api/admin/metrics/top-services`, { headers }),
        axios.get(`${API_URL}/api/admin/metrics/monthly-revenue`, { headers }),
        axios.get(`${API_URL}/api/admin/metrics/subscriptions-status`, { headers })
      ]);

      setUsersData(usersResponse.data.data);
      setServicesData(servicesResponse.data.data);
      setRevenueData(revenueResponse.data.data);
      setSubscriptionsData(subscriptionsResponse.data.data);

    } catch (error) {
      console.error('Error loading metrics:', error);
      setError('Error al cargar las métricas del sistema');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  if (!isAdmin()) {
    return (
      <div className="container py-4">
        <Alert variant="danger">
          No tienes permisos para acceder a esta página.
        </Alert>
      </div>
    );
  }

  return (
    <div className="panel-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="panel-title">Panel de Control - Métricas del Sistema</h2>
        <div>
          <Button variant="primary" onClick={loadAllMetrics} className="me-2" disabled={loading}>
            <i className="bi bi-arrow-clockwise me-2"></i>
            Actualizar
          </Button>
          <Button variant="secondary" onClick={() => navigate('/dashboard')} className="me-2">
            Volver al Dashboard
          </Button>
          <Button variant="danger" onClick={logout}>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" size="lg">
            <span className="visually-hidden">Cargando métricas...</span>
          </Spinner>
          <p className="mt-3">Cargando métricas del sistema...</p>
        </div>
      ) : (
        <div className="metrics-grid-simple">
          {/* Gráfica 1: Número de Usuarios */}
          <div className="metric-section">
            <div className="metric-content">
              <h3>Número de Usuarios Registrados</h3>
              {usersData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={usersData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="usuarios" fill="#0088FE" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Gráfica 2: Servicios Más Suscritos */}
          <div className="metric-section">
            <div className="metric-content">
              <h3>Servicios Más Suscritos</h3>
              {servicesData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={servicesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="servicio" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="suscripciones" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Gráfica 3: Ingresos por Mes */}
          <div className="metric-section">
            <div className="metric-content">
              <h3>Ingresos por Mes</h3>
              {revenueData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis tickFormatter={(value) => `$${value}`} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="ingresos" stroke="#FFBB28" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Gráfica 4: Suscripciones Activas/Inactivas */}
          <div className="metric-section">
            <div className="metric-content">
              <h3>Suscripciones Activas vs Inactivas</h3>
              {subscriptionsData.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={subscriptionsData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ estado, percent }) => `${estado} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="cantidad"
                    >
                      {subscriptionsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PanelControl;