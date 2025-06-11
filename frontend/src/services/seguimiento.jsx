import React, { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Card, Row, Col, Form, Spinner } from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import axios from 'axios';
import '../vcss/SeguimientoGastos.css';

const API_URL = 'http://127.0.0.1:5000';

// Colores para el gráfico de pie
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4'];

const SeguimientoGastos = () => {
  const { user, logout } = useAuten();
  const navigate = useNavigate();
  
  // Estados principales
  const [datosGastos, setDatosGastos] = useState({
    gastos_por_periodo: [],
    gastos_por_categoria: [],
    resumen: {},
    configuracion: {}
  });
  const [categorias, setCategorias] = useState([]);
  const [añosDisponibles, setAñosDisponibles] = useState([]);
  
  // Estados de filtros
  const [periodo, setPeriodo] = useState('mensual');
  const [añoSeleccionado, setAñoSeleccionado] = useState(new Date().getFullYear());
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  
  // Estados de UI
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      loadInitialData();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadExpenseData();
    }
  }, [periodo, añoSeleccionado, categoriaSeleccionada, user]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await loadCategories();
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Error al cargar datos iniciales');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/user/expense-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setCategorias(response.data.categorias);
      setAñosDisponibles(response.data.años_disponibles);
      
      // Si no hay año seleccionado y hay años disponibles, seleccionar el más reciente
      if (response.data.años_disponibles.length > 0 && !añoSeleccionado) {
        setAñoSeleccionado(response.data.años_disponibles[0]);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      throw error;
    }
  };

  const loadExpenseData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        periodo,
        año: añoSeleccionado.toString()
      });
      
      if (categoriaSeleccionada) {
        params.append('categoria_id', categoriaSeleccionada);
      }
      
      const response = await axios.get(`${API_URL}/api/user/expense-tracking?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setDatosGastos(response.data);
    } catch (error) {
      console.error('Error loading expense data:', error);
      setError('Error al cargar datos de gastos');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${label}`}</p>
          <p className="value">
            {`Gastos: ${formatCurrency(payload[0].value)}`}
          </p>
          {payload[0].payload.total_suscripciones && (
            <p className="suscripciones">
              {`Suscripciones: ${payload[0].payload.total_suscripciones}`}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="custom-tooltip">
          <p className="label">{data.name}</p>
          <p className="value">{formatCurrency(data.value)}</p>
          <p className="percentage">
            {`${((data.value / datosGastos.resumen.total_gastado) * 100).toFixed(1)}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  if (!user) {
    return (
      <div className="container py-4">
        <Alert variant="warning">
          Debes iniciar sesión para ver el seguimiento de gastos
        </Alert>
      </div>
    );
  }

  return (
    <div className="seguimiento-gastos-container container py-4">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}

      {/* Header con navegación */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Seguimiento de Gastos</h2>
          <p className="text-muted mb-0">Analiza tus gastos en suscripciones con gráficos y estadísticas</p>
        </div>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-secondary" 
            onClick={() => navigate('/dashboard')}
            className="d-flex align-items-center"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Volver al Dashboard
          </Button>
          <Button 
            variant="danger" 
            onClick={handleLogout}
            className="d-flex align-items-center"
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {/* Información del usuario */}
      <div className="user-info-bar mb-4 p-3 bg-light rounded">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="mb-1">
              <i className="bi bi-person-circle me-2"></i>
              {user.nombre} {user.apellido}
            </h6>
            <small className="text-muted">{user.email}</small>
          </div>
          <Badge bg="info" className="fs-6">Análisis Financiero</Badge>
        </div>
      </div>

      {/* Controles de filtros */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">
            <i className="bi bi-funnel me-2"></i>
            Filtros de Análisis
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Periodo de análisis</Form.Label>
                <Form.Select 
                  value={periodo} 
                  onChange={(e) => setPeriodo(e.target.value)}
                >
                  <option value="mensual">Mensual</option>
                  <option value="anual">Anual</option>
                </Form.Select>
              </Form.Group>
            </Col>
            {periodo === 'mensual' && (
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Año</Form.Label>
                  <Form.Select 
                    value={añoSeleccionado} 
                    onChange={(e) => setAñoSeleccionado(parseInt(e.target.value))}
                  >
                    {añosDisponibles.map(año => (
                      <option key={año} value={año}>{año}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Filtrar por categoría</Form.Label>
                <Form.Select 
                  value={categoriaSeleccionada} 
                  onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre} ({categoria.total_suscripciones} suscripciones)
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          {(categoriaSeleccionada || periodo) && (
            <div className="d-flex justify-content-end">
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => {
                  setCategoriaSeleccionada('');
                  setPeriodo('mensual');
                  setAñoSeleccionado(new Date().getFullYear());
                }}
              >
                <i className="bi bi-x-circle me-1"></i>
                Limpiar Filtros
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
          <p className="mt-3">Cargando análisis de gastos...</p>
        </div>
      ) : (
        <>
          {/* Resumen de estadísticas */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="stat-card border-primary">
                <Card.Body className="text-center">
                  <h4 className="text-primary mb-1">
                    {formatCurrency(datosGastos.resumen.total_gastado || 0)}
                  </h4>
                  <small className="text-muted">Total Gastado</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="stat-card border-success">
                <Card.Body className="text-center">
                  <h4 className="text-success mb-1">
                    {datosGastos.resumen.total_suscripciones || 0}
                  </h4>
                  <small className="text-muted">Suscripciones</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="stat-card border-warning">
                <Card.Body className="text-center">
                  <h4 className="text-warning mb-1">
                    {datosGastos.resumen.total_categorias || 0}
                  </h4>
                  <small className="text-muted">Categorías</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="stat-card border-info">
                <Card.Body className="text-center">
                  <h4 className="text-info mb-1">
                    {formatCurrency(datosGastos.resumen.gasto_promedio || 0)}
                  </h4>
                  <small className="text-muted">Promedio</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Gráficos */}
          <Row>
            {/* Gráfico de gastos por periodo */}
            <Col lg={8}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <i className="bi bi-bar-chart me-2"></i>
                    Gastos por {periodo === 'mensual' ? 'Mes' : 'Año'}
                    {periodo === 'mensual' && ` - ${añoSeleccionado}`}
                  </h5>
                </Card.Header>
                <Card.Body>
                  {datosGastos.gastos_por_periodo.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={datosGastos.gastos_por_periodo}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="periodo" />
                        <YAxis tickFormatter={(value) => `$${value}`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar 
                          dataKey="total_gastos" 
                          fill="#8884d8" 
                          name="Gastos Totales"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-bar-chart display-4 text-muted"></i>
                      <h5 className="mt-3">No hay datos para mostrar</h5>
                      <p className="text-muted">
                        {categoriaSeleccionada 
                          ? 'No tienes gastos en esta categoría para el periodo seleccionado' 
                          : 'No tienes gastos registrados para el periodo seleccionado'}
                      </p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* Gráfico de gastos por categoría */}
            <Col lg={4}>
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">
                    <i className="bi bi-pie-chart me-2"></i>
                    Distribución por Categoría
                  </h5>
                </Card.Header>
                <Card.Body>
                  {datosGastos.gastos_por_categoria.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={datosGastos.gastos_por_categoria}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ categoria, value }) => 
                            `${categoria}: ${((value / datosGastos.resumen.total_gastado) * 100).toFixed(0)}%`
                          }
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="total_gastos"
                          nameKey="categoria"
                        >
                          {datosGastos.gastos_por_categoria.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-pie-chart display-4 text-muted"></i>
                      <h5 className="mt-3">No hay datos para mostrar</h5>
                      <p className="text-muted">No tienes gastos por categorías</p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Tabla detallada de categorías */}
          {datosGastos.gastos_por_categoria.length > 0 && (
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="bi bi-table me-2"></i>
                  Detalle por Categorías
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Categoría</th>
                        <th>Total Gastado</th>
                        <th>Suscripciones</th>
                        <th>Promedio</th>
                        <th>Porcentaje</th>
                      </tr>
                    </thead>
                    <tbody>
                      {datosGastos.gastos_por_categoria.map((categoria, index) => (
                        <tr key={categoria.categoria_id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div 
                                className="category-color me-2"
                                style={{ 
                                  backgroundColor: COLORS[index % COLORS.length],
                                  width: '12px',
                                  height: '12px',
                                  borderRadius: '50%'
                                }}
                              ></div>
                              {categoria.categoria}
                            </div>
                          </td>
                          <td className="fw-bold text-success">
                            {formatCurrency(categoria.total_gastos)}
                          </td>
                          <td>
                            <Badge bg="info">{categoria.total_suscripciones}</Badge>
                          </td>
                          <td>{formatCurrency(categoria.gasto_promedio)}</td>
                          <td>
                            <div className="progress" style={{ height: '20px' }}>
                              <div 
                                className="progress-bar" 
                                style={{ 
                                  width: `${(categoria.total_gastos / datosGastos.resumen.total_gastado) * 100}%`,
                                  backgroundColor: COLORS[index % COLORS.length]
                                }}
                              >
                                {((categoria.total_gastos / datosGastos.resumen.total_gastado) * 100).toFixed(1)}%
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card.Body>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default SeguimientoGastos;