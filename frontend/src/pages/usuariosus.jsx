import React, { useEffect, useState } from 'react';
import { useAuten } from '../components/FuncSistemas/Auten';
import '../vcss/supscripciones.css';

const UsuarioSus = () => {
  const { user } = useAuten();
  const [suscripciones, setSuscripciones] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [tiposServicios, setTiposServicios] = useState([]);

  useEffect(() => {
    if (!user?.id) return;

    const todasLasSuscripciones = JSON.parse(localStorage.getItem("suscripciones")) || [];
    const serviciosGuardados = JSON.parse(localStorage.getItem("servicios")) || [];
    const tiposGuardados = JSON.parse(localStorage.getItem("tiposServicios")) || [];

    // Filtrar las suscripciones que pertenecen al usuario logeado
    const suscripcionesDelUsuario = todasLasSuscripciones.filter(
      (s) => Number(s.ID_USUARIO) === Number(user.id)
    );

    setSuscripciones(suscripcionesDelUsuario);
    setServicios(serviciosGuardados);
    setTiposServicios(tiposGuardados);
  }, [user]);

  const obtenerNombreServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    return servicio?.Nombre || 'Desconocido';
  };

  const obtenerTipoServicio = (idServicio) => {
    const servicio = servicios.find(s => s.ID === idServicio);
    const tipo = tiposServicios.find(t => t.ID === servicio?.ID_TServicio);
    return tipo?.Nombre || 'Desconocido';
  };

  const cancelarSuscripcion = (idSuscripcion) => {
    const todas = JSON.parse(localStorage.getItem("suscripciones")) || [];
    const index = todas.findIndex(s => s.ID === idSuscripcion && Number(s.ID_USUARIO) === Number(user?.id));

    if (index !== -1) {
      todas[index].Estado = "Cancelada";
      localStorage.setItem("suscripciones", JSON.stringify(todas));
      // Actualizar estado local
      setSuscripciones(todas.filter(s => Number(s.ID_USUARIO) === Number(user?.id)));
    }
  };

  return (
    <div className="suscripciones-container">
      <h2>Mis Suscripciones</h2>
      <table className="table-suscripciones">
        <thead>
          <tr>
            <th>ID</th>
            <th>Servicio</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Inicio</th>
            <th>Vencimiento</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {suscripciones.map((s) => (
            <tr key={s.ID}>
              <td>{s.ID}</td>
              <td>{obtenerNombreServicio(s.ID_SERVICIO)}</td>
              <td>{obtenerTipoServicio(s.ID_SERVICIO)}</td>
              <td>
                <span className={`badge badge-${s.Estado.toLowerCase()}`}>
                  {s.Estado}
                </span>
              </td>
              <td>{s.Fecha_Inicio}</td>
              <td>{s.Fecha_venc}</td>
              <td>
                {s.Estado === "Activa" ? (
                  <button className="btn-eliminar" onClick={() => cancelarSuscripcion(s.ID)}>
                    Cancelar
                  </button>
                ) : (
                  <span style={{ color: "#888" }}>—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UsuarioSus;
