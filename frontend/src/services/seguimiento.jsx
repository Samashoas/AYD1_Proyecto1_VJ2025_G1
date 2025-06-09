import React, { useEffect, useState } from 'react';
import '../vcss/seguimiento.css';
import { useAuten } from '../components/FuncSistemas/Auten';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell
} from 'recharts';
import { Alert } from 'react-bootstrap';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const Seguimiento = () => {
  const { user } = useAuten();
  const [suscripciones, setSuscripciones] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [tiposServicios, setTiposServicios] = useState([]);
  const [periodo, setPeriodo] = useState('mensual');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [error, setError] = useState(null);
  const [datosGrafico, setDatosGrafico] = useState([]);
  const [datosPie, setDatosPie] = useState([]);

  useEffect(() => {
    cargarDatos();
    window.addEventListener('storage', cargarDatos);
    return () => window.removeEventListener('storage', cargarDatos);
  }, []);

  useEffect(() => {
    if (user && servicios.length > 0 && tiposServicios.length > 0) {
      procesarDatos();
    }
  }, [user, servicios, tiposServicios, periodo, categoriaSeleccionada, suscripciones]);

  const cargarDatos = () => {
    try {
      const storedServicios = JSON.parse(localStorage.getItem("servicios")) || [];
      const storedTipos = JSON.parse(localStorage.getItem("tiposServicios")) || [];
      const storedSuscripciones = JSON.parse(localStorage.getItem("suscripciones")) || [];

      setServicios(storedServicios);
      setTiposServicios(storedTipos);
      setSuscripciones(storedSuscripciones);
    } catch (error) {
      console.error('Error cargando datos de seguimiento:', error);
      setError('Error al cargar los datos');
    }
  };

  const obtenerNombreServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    return servicio?.Nombre || "Desconocido";
  };

  const obtenerCategoriaServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    if (!servicio) return "Desconocido";

    const tipo = tiposServicios.find(t => t.ID === servicio.ID_TServicio);
    return tipo?.Nombre || "Desconocido";
  };

  const procesarDatos = () => {
    const suscripcionesUsuario = suscripciones.filter(s => s.ID_USUARIO === user.id && s.Estado === "Activa");
    if (suscripcionesUsuario.length === 0) {
      setDatosGrafico([]);
      setDatosPie([]);
      return;
    }

    const datosPorCategoria = {};
    const datosPorMes = {};
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    suscripcionesUsuario.forEach(suscripcion => {
      const servicio = servicios.find(s => s.ID === suscripcion.ID_SERVICIO);
      if (!servicio) return;

      const categoria = obtenerCategoriaServicio(servicio.ID);
      if (categoriaSeleccionada && categoria !== categoriaSeleccionada) return;

      datosPorCategoria[categoria] = (datosPorCategoria[categoria] || 0) + servicio.Precio;

      const fecha = new Date(suscripcion.Fecha_Inicio);
      const mes = fecha.getMonth();
      const año = fecha.getFullYear();
      const clave = periodo === 'mensual' ? `${mes}-${año}` : `${año}`;

      if (!datosPorMes[clave]) {
        datosPorMes[clave] = {
          periodo: periodo === 'mensual' ? `${meses[mes]} ${año}` : `${año}`,
          total: 0
        };
      }

      datosPorMes[clave].total += servicio.Precio;
    });

    const datosBarras = Object.values(datosPorMes).sort((a, b) => {
      const [mesA, añoA] = a.periodo.split(' ');
      const [mesB, añoB] = b.periodo.split(' ');
      return añoA - añoB || meses.indexOf(mesA) - meses.indexOf(mesB);
    });

    const datosPieChart = Object.keys(datosPorCategoria).map(categoria => ({
      name: categoria,
      value: datosPorCategoria[categoria]
    }));

    setDatosGrafico(datosBarras);
    setDatosPie(datosPieChart);
  };

  const calcularTotalGastos = () => {
    return datosGrafico.reduce((total, item) => total + item.total, 0);
  };

  return (
    <div className="seguimiento-container">
      {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}

      <div className="seguimiento-header">
        <h2>Seguimiento de Gastos en Suscripciones</h2>
        <div className="controles">
          <label>
            Periodo:
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              <option value="mensual">Mensual</option>
              <option value="anual">Anual</option>
            </select>
          </label>

          <label>
            Categoría:
            <select value={categoriaSeleccionada} onChange={(e) => setCategoriaSeleccionada(e.target.value)}>
              <option value="">Todas las categorías</option>
              {tiposServicios.map(tipo => (
                <option key={tipo.ID} value={tipo.Nombre}>{tipo.Nombre}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="resumen">
        <div className="resumen-card">
          <h3>Total Gastado</h3>
          <p className="monto">${calcularTotalGastos().toFixed(2)}</p>
          <p className="periodo">{periodo === 'mensual' ? 'este mes' : 'este año'}</p>
        </div>
        <div className="resumen-card">
          <h3>Suscripciones Activas</h3>
          <p className="monto">
            {suscripciones.filter(s => s.ID_USUARIO === user.id && s.Estado === "Activa").length}
          </p>
        </div>
        <div className="resumen-card">
          <h3>Categorías</h3>
          <p className="monto">{datosPie.length}</p>
        </div>
      </div>

      <div className="graficos-container">
        <div className="grafico-barras">
          <h3>Gastos por {periodo === 'mensual' ? 'Mes' : 'Año'}</h3>
          <BarChart width={600} height={300} data={datosGrafico} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="periodo" />
            <YAxis />
            <Tooltip formatter={(value) => [`$${value}`, 'Gasto']} />
            <Legend />
            <Bar dataKey="total" fill="#8884d8" name="Gasto total" />
          </BarChart>
        </div>

        <div className="grafico-pie">
          <h3>Distribución por Categoría</h3>
          {datosPie.length > 0 ? (
            <PieChart width={400} height={300}>
              <Pie
                data={datosPie}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {datosPie.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`$${value}`, 'Gasto']} />
              <Legend />
            </PieChart>
          ) : (
            <p className="sin-datos">No hay datos para mostrar</p>
          )}
        </div>
      </div>

      <div className="lista-suscripciones">
        <h3>Tus Suscripciones Activas</h3>
        <table>
          <thead>
            <tr>
              <th>Servicio</th>
              <th>Categoría</th>
              <th>Fecha Inicio</th>
              <th>Fecha Vencimiento</th>
              <th>Costo Mensual</th>
            </tr>
          </thead>
          <tbody>
            {suscripciones
              .filter(s => s.ID_USUARIO === user.id && s.Estado === "Activa")
              .map(suscripcion => {
                const servicio = servicios.find(s => s.ID === suscripcion.ID_SERVICIO);
                if (!servicio) return null;

                const categoria = obtenerCategoriaServicio(servicio.ID);
                if (categoriaSeleccionada && categoria !== categoriaSeleccionada) return null;

                return (
                  <tr key={suscripcion.ID}>
                    <td>{servicio.Nombre}</td>
                    <td>{categoria}</td>
                    <td>{new Date(suscripcion.Fecha_Inicio).toLocaleDateString()}</td>
                    <td>{new Date(suscripcion.Fecha_venc).toLocaleDateString()}</td>
                    <td>${servicio.Precio.toFixed(2)}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Seguimiento;
