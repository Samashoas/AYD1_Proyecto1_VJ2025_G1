import { useState, useEffect } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import { useNavigate } from 'react-router-dom';
import { Alert, Spinner, Button, Card, Row, Col, Table } from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts';
import axios from 'axios';
import '../vcss/reports.css';

const API_URL = 'http://127.0.0.1:5000';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const Reports = () => {
  const { user, isAdmin, logout } = useAuten();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState('users');
  
  // Estados para datos de reportes
  const [usersData, setUsersData] = useState([]);
  const [categoriesData, setCategoriesData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [subscriptionsData, setSubscriptionsData] = useState([]);

  useEffect(() => {
    if (isAdmin()) {
      loadAllReportsData();
    }
  }, []);

  const loadAllReportsData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [usersResponse, subscriptionsResponse] = await Promise.all([
        axios.get(`${API_URL}/api/admin/users`, { headers }),
        axios.get(`${API_URL}/api/admin/subscriptions`, { headers })
      ]);

      setUsersData(usersResponse.data.users);
      setSubscriptionsData(subscriptionsResponse.data.subscriptions);
      
      // Procesar datos para reportes
      processDataForReports(usersResponse.data.users, subscriptionsResponse.data.subscriptions);

    } catch (error) {
      console.error('Error loading reports data:', error);
      setError('Error al cargar los datos de los reportes');
    } finally {
      setLoading(false);
    }
  };

  const processDataForReports = (users, subscriptions) => {
    // Procesar datos por categoría
    const categoriesMap = {};
    subscriptions.forEach(sub => {
      const categoria = sub.servicio.categoria;
      if (!categoriesMap[categoria]) {
        categoriesMap[categoria] = {
          categoria,
          total_suscripciones: 0,
          ingresos_totales: 0,
          activas: 0,
          inactivas: 0
        };
      }
      categoriesMap[categoria].total_suscripciones++;
      categoriesMap[categoria].ingresos_totales += sub.servicio.precio;
      if (sub.estado === 'ACTIVA') {
        categoriesMap[categoria].activas++;
      } else {
        categoriesMap[categoria].inactivas++;
      }
    });
    setCategoriesData(Object.values(categoriesMap));

    // Procesar ingresos por mes
    const revenueMap = {};
    subscriptions.forEach(sub => {
      const mes = new Date(sub.fecha_inicio).toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long' 
      });
      if (!revenueMap[mes]) {
        revenueMap[mes] = {
          mes,
          ingresos: 0,
          suscripciones: 0
        };
      }
      revenueMap[mes].ingresos += sub.servicio.precio;
      revenueMap[mes].suscripciones++;
    });
    setRevenueData(Object.values(revenueMap));
  };

  const downloadReport = (reportType) => {
    const reportElement = document.getElementById(`report-${reportType}`);
    if (!reportElement) return;

    const reportHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Reporte - ${getReportTitle(reportType)}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .report-info { margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #007bff; color: white; }
            tr:nth-child(even) { background-color: #f2f2f2; }
            .chart-placeholder { 
              width: 100%; 
              height: 300px; 
              border: 1px solid #ddd; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              background: #f8f9fa; 
              margin: 20px 0;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${getReportTitle(reportType)}</h1>
            <p>Fecha de generación: ${new Date().toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          ${reportElement.innerHTML}
        </body>
      </html>
    `;

    const blob = new Blob([reportHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${reportType}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const printReport = (reportType) => {
    const reportElement = document.getElementById(`report-${reportType}`);
    if (!reportElement) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Reporte - ${getReportTitle(reportType)}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #007bff; color: white; }
            tr:nth-child(even) { background-color: #f2f2f2; }
            .chart-placeholder { 
              width: 100%; 
              height: 200px; 
              border: 1px solid #ddd; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              background: #f8f9fa; 
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${getReportTitle(reportType)}</h1>
            <p>Fecha: ${new Date().toLocaleDateString('es-ES')}</p>
          </div>
          ${reportElement.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getReportTitle = (reportType) => {
    const titles = {
      'users': 'Suscripciones por Usuario',
      'categories': 'Suscripciones por Categoría',
      'revenue': 'Total de Ingresos por Suscripciones'
    };
    return titles[reportType] || 'Reporte';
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
    <div className="reports-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="reports-title">Reportes del Sistema</h2>
        <div>
          <Button variant="secondary" onClick={() => navigate('/dashboard')} className="me-2">
            Volver al Dashboard
          </Button>
          <Button variant="danger" onClick={logout}>
            Cerrar Sesión
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      {/* Navegación de reportes */}
      <Row className="mb-4">
        <Col>
          <div className="report-tabs">
            <Button 
              variant={activeReport === 'users' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveReport('users')}
              className="me-2 mb-2"
            >
              Suscripciones por Usuario
            </Button>
            <Button 
              variant={activeReport === 'categories' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveReport('categories')}
              className="me-2 mb-2"
            >
              Suscripciones por Categoría
            </Button>
            <Button 
              variant={activeReport === 'revenue' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveReport('revenue')}
              className="me-2 mb-2"
            >
              Ingresos por Suscripciones
            </Button>
          </div>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status" size="lg">
            <span className="visually-hidden">Cargando reportes...</span>
          </Spinner>
          <p className="mt-3">Generando reportes...</p>
        </div>
      ) : (
        <>
          {/* Reporte 1: Suscripciones por Usuario */}
          {activeReport === 'users' && (
            <Card className="report-card">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h4>Reporte de Suscripciones por Usuario</h4>
                <div>
                  <Button variant="success" onClick={() => downloadReport('users')} className="me-2">
                    <i className="bi bi-download me-2"></i>Descargar HTML
                  </Button>
                  <Button variant="info" onClick={() => printReport('users')}>
                    <i className="bi bi-printer me-2"></i>Imprimir
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div id="report-users">
                  <div className="report-info">
                    <Row>
                      <Col md={6}>
                        <p><strong>Total de usuarios analizados:</strong> {usersData.length}</p>
                        <p><strong>Usuarios con suscripciones:</strong> {
                          usersData.filter(user => 
                            subscriptionsData.some(sub => sub.usuario.id === user.id)
                          ).length
                        }</p>
                      </Col>
                      <Col md={6}>
                        <p><strong>Total de suscripciones:</strong> {subscriptionsData.length}</p>
                        <p><strong>Suscripciones activas:</strong> {
                          subscriptionsData.filter(sub => sub.estado === 'ACTIVA').length
                        }</p>
                      </Col>
                    </Row>
                  </div>

                  <div className="chart-placeholder">
                    <div style={{ width: '100%', height: '250px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={usersData.slice(0, 10).map(user => ({
                          usuario: `${user.nombre} ${user.apellido}`,
                          suscripciones: subscriptionsData.filter(sub => sub.usuario.id === user.id).length
                        }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="usuario" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="suscripciones" fill="#0088FE" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Username</th>
                        <th>Total Suscripciones</th>
                        <th>Activas</th>
                        <th>Inactivas</th>
                        <th>Total Pagado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersData.map(user => {
                        const userSubs = subscriptionsData.filter(sub => sub.usuario.id === user.id);
                        const activeSubs = userSubs.filter(sub => sub.estado === 'ACTIVA');
                        const inactiveSubs = userSubs.filter(sub => sub.estado !== 'ACTIVA');
                        const totalPaid = userSubs.reduce((sum, sub) => sum + sub.servicio.precio, 0);

                        return (
                          <tr key={user.id}>
                            <td>{user.nombre} {user.apellido}</td>
                            <td>{user.email}</td>
                            <td>{user.username}</td>
                            <td>{userSubs.length}</td>
                            <td>{activeSubs.length}</td>
                            <td>{inactiveSubs.length}</td>
                            <td>${totalPaid.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Reporte 2: Suscripciones por Categoría */}
          {activeReport === 'categories' && (
            <Card className="report-card">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h4>Reporte de Suscripciones por Categoría</h4>
                <div>
                  <Button variant="success" onClick={() => downloadReport('categories')} className="me-2">
                    <i className="bi bi-download me-2"></i>Descargar HTML
                  </Button>
                  <Button variant="info" onClick={() => printReport('categories')}>
                    <i className="bi bi-printer me-2"></i>Imprimir
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div id="report-categories">
                  <div className="report-info">
                    <Row>
                      <Col md={6}>
                        <p><strong>Total de categorías:</strong> {categoriesData.length}</p>
                        <p><strong>Categoría más popular:</strong> {
                          categoriesData.length > 0 ? 
                          categoriesData.reduce((max, cat) => 
                            cat.total_suscripciones > max.total_suscripciones ? cat : max
                          ).categoria : 'N/A'
                        }</p>
                      </Col>
                      <Col md={6}>
                        <p><strong>Total ingresos:</strong> ${
                          categoriesData.reduce((sum, cat) => sum + cat.ingresos_totales, 0).toFixed(2)
                        }</p>
                        <p><strong>Promedio por categoría:</strong> ${
                          categoriesData.length > 0 ? 
                          (categoriesData.reduce((sum, cat) => sum + cat.ingresos_totales, 0) / categoriesData.length).toFixed(2) : '0.00'
                        }</p>
                      </Col>
                    </Row>
                  </div>

                  <Row>
                    <Col md={6}>
                      <div className="chart-placeholder">
                        <div style={{ width: '100%', height: '300px' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoriesData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="categoria" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="total_suscripciones" fill="#00C49F" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="chart-placeholder">
                        <div style={{ width: '100%', height: '300px' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={categoriesData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ categoria, percent }) => `${categoria} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="ingresos_totales"
                              >
                                {categoriesData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </Col>
                  </Row>

                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Categoría</th>
                        <th>Total Suscripciones</th>
                        <th>Activas</th>
                        <th>Inactivas</th>
                        <th>Ingresos Totales</th>
                        <th>Promedio por Suscripción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoriesData.map((categoria, index) => (
                        <tr key={index}>
                          <td>{categoria.categoria}</td>
                          <td>{categoria.total_suscripciones}</td>
                          <td>{categoria.activas}</td>
                          <td>{categoria.inactivas}</td>
                          <td>${categoria.ingresos_totales.toFixed(2)}</td>
                          <td>${(categoria.ingresos_totales / categoria.total_suscripciones).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Reporte 3: Ingresos por Suscripciones */}
          {activeReport === 'revenue' && (
            <Card className="report-card">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h4>Reporte de Ingresos por Suscripciones</h4>
                <div>
                  <Button variant="success" onClick={() => downloadReport('revenue')} className="me-2">
                    <i className="bi bi-download me-2"></i>Descargar HTML
                  </Button>
                  <Button variant="info" onClick={() => printReport('revenue')}>
                    <i className="bi bi-printer me-2"></i>Imprimir
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <div id="report-revenue">
                  <div className="report-info">
                    <Row>
                      <Col md={3}>
                        <div className="stat-card">
                          <h5>Total Suscripciones</h5>
                          <h3>{subscriptionsData.length}</h3>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="stat-card">
                          <h5>Ingresos Totales</h5>
                          <h3>${subscriptionsData.reduce((sum, sub) => sum + sub.servicio.precio, 0).toFixed(2)}</h3>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="stat-card">
                          <h5>Precio Promedio</h5>
                          <h3>${subscriptionsData.length > 0 ? (subscriptionsData.reduce((sum, sub) => sum + sub.servicio.precio, 0) / subscriptionsData.length).toFixed(2) : '0.00'}</h3>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="stat-card">
                          <h5>Suscripciones Activas</h5>
                          <h3>{subscriptionsData.filter(sub => sub.estado === 'ACTIVA').length}</h3>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <div className="chart-placeholder">
                    <div style={{ width: '100%', height: '400px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="mes" />
                          <YAxis />
                          <Tooltip formatter={(value, name) => [
                            name === 'ingresos' ? `$${value.toFixed(2)}` : value,
                            name === 'ingresos' ? 'Ingresos' : 'Suscripciones'
                          ]} />
                          <Legend />
                          <Bar dataKey="ingresos" fill="#FFBB28" name="Ingresos ($)" />
                          <Bar dataKey="suscripciones" fill="#FF8042" name="Suscripciones" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Mes</th>
                        <th>Número de Suscripciones</th>
                        <th>Ingresos ($)</th>
                        <th>Promedio por Suscripción ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {revenueData.map((item, index) => (
                        <tr key={index}>
                          <td>{item.mes}</td>
                          <td>{item.suscripciones}</td>
                          <td>${item.ingresos.toFixed(2)}</td>
                          <td>${(item.ingresos / item.suscripciones).toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}>
                        <td>TOTAL</td>
                        <td>{revenueData.reduce((sum, item) => sum + item.suscripciones, 0)}</td>
                        <td>${revenueData.reduce((sum, item) => sum + item.ingresos, 0).toFixed(2)}</td>
                        <td>${revenueData.length > 0 ? (revenueData.reduce((sum, item) => sum + item.ingresos, 0) / revenueData.reduce((sum, item) => sum + item.suscripciones, 0)).toFixed(2) : '0.00'}</td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;