import React, { useEffect, useState } from 'react';
import '../vcss/servicios.css';

const initServiciosData = () => {
if (!localStorage.getItem("tiposServicios")) {
const tipos = [
    { ID: 1, Nombre: "Streaming", Descripcion: "Plataformas de video" },
    { ID: 2, Nombre: "Almacenamiento", Descripcion: "Nube y backups" },
    { ID: 3, Nombre: "Gaming", Descripcion: "Juegos en línea" },
    { ID: 4, Nombre: "Música", Descripcion: "Plataformas de streaming musical" },
    { ID: 5, Nombre: "Software", Descripcion: "Aplicaciones y herramientas digitales" },
    { ID: 6, Nombre: "Educación", Descripcion: "Plataformas educativas en línea" },
    { ID: 7, Nombre: "Productividad", Descripcion: "Herramientas de organización y trabajo" },
    { ID: 8, Nombre: "VPN", Descripcion: "Servicios de red privada virtual" }
];
localStorage.setItem("tiposServicios", JSON.stringify(tipos));
}

if (!localStorage.getItem("servicios")) {
const servicios = [
    { ID: 1, Nombre: "Netflix", Descripcion: "Plataforma de streaming", Precio: 20.99, Plan: "Mensual", ID_TServicio: 1 },
    { ID: 2, Nombre: "Google Drive", Descripcion: "Almacenamiento en la nube", Precio: 10.5, Plan: "Anual", ID_TServicio: 2 },
];
localStorage.setItem("servicios", JSON.stringify(servicios));
}
};

const Servicios = () => {
const [servicios, setServicios] = useState([]);
const [tiposServicios, setTiposServicios] = useState([]);
const [filtroTipo, setFiltroTipo] = useState("");
const [filtroPlan, setFiltroPlan] = useState("");

const [formulario, setFormulario] = useState({
ID: null,
Nombre: '',
Descripcion: '',
Precio: '',
Plan: '',
ID_TServicio: '',
});

useEffect(() => {
initServiciosData();
setServicios(JSON.parse(localStorage.getItem("servicios")) || []);
setTiposServicios(JSON.parse(localStorage.getItem("tiposServicios")) || []);
}, []);

const obtenerTipoServicio = (idTipo) => {
const tipo = tiposServicios.find(t => t.ID === idTipo);
return tipo?.Nombre || "Desconocido";
};

const serviciosFiltrados = servicios.filter((s) => {
return (
    (!filtroTipo || s.ID_TServicio.toString() === filtroTipo) &&
    (!filtroPlan || s.Plan === filtroPlan)
);
});

const handleGuardar = () => {
const nuevosServicios = [...servicios];
if (formulario.ID) {
    const index = nuevosServicios.findIndex(s => s.ID === formulario.ID);
    nuevosServicios[index] = formulario;
} else {
    const nuevoID = servicios.length ? Math.max(...servicios.map(s => s.ID)) + 1 : 1;
    nuevosServicios.push({ ...formulario, ID: nuevoID });
}
localStorage.setItem("servicios", JSON.stringify(nuevosServicios));
setServicios(nuevosServicios);
resetFormulario();
};

const handleEditar = (servicio) => {
setFormulario(servicio);
};

const handleEliminar = (id) => {
const nuevos = servicios.filter(s => s.ID !== id);
localStorage.setItem("servicios", JSON.stringify(nuevos));
setServicios(nuevos);
resetFormulario();
};

const resetFormulario = () => {
setFormulario({
    ID: null,
    Nombre: '',
    Descripcion: '',
    Precio: '',
    Plan: '',
    ID_TServicio: '',
});
};

return (
<div className="servicios-container">
    <div className="servicios-header">
    <h2>Gestión de Servicios Disponibles</h2>
    </div>

    <div className="filtros">
    <label>
    Tipo de servicio:
    <select 
        value={filtroTipo} 
        onChange={(e) => setFiltroTipo(e.target.value)}
        className="select-tipo-servicio" // Agrega esta clase si necesitas estilos
    >
        <option value="">Todos</option>
        {tiposServicios.map((tipo) => (
        <option key={tipo.ID} value={tipo.ID}>
            {tipo.Nombre}
        </option>
        ))}
    </select>
    </label>

    <label>
        Tipo de plan:
        <select value={filtroPlan} onChange={(e) => setFiltroPlan(e.target.value)}>
        <option value="">Todos</option>
        <option value="Mensual">Mensual</option>
        <option value="Anual">Anual</option>
        <option value="Trimestral">Trimestral</option>
        <option value="Semestral">Semestral</option>
        </select>
    </label>
    </div>

    <table className="table-servicios">
    <thead>
        <tr>
        <th>ID</th>
        <th>Nombre</th>
        <th>Descripción</th>
        <th>Precio</th>
        <th>Plan</th>
        <th>Tipo Servicio</th>
        <th>Acciones</th>
        </tr>
    </thead>
    <tbody>
        {serviciosFiltrados.map((s) => (
        <tr key={s.ID}>
            <td>{s.ID}</td>
            <td>{s.Nombre}</td>
            <td>{s.Descripcion}</td>
            <td>${s.Precio}</td>
            <td>{s.Plan}</td>
            <td>{obtenerTipoServicio(s.ID_TServicio)}</td>
            <td>
            <button className="btn-editar" onClick={() => handleEditar(s)}>
                Editar
            </button>
            <button className="btn-eliminar" onClick={() => handleEliminar(s.ID)}>
                Eliminar
            </button>
            </td>
        </tr>
        ))}
    </tbody>
    </table>

    <h3 style={{ marginTop: '30px' }}>
    {formulario.ID ? "Editar Servicio" : "Crear Nuevo Servicio"}
    </h3>

    <form
    onSubmit={(e) => {
        e.preventDefault();
        handleGuardar();
    }}
    className="formulario"
    >
    <label>
        Nombre:
        <input
        type="text"
        value={formulario.Nombre}
        onChange={(e) => setFormulario({ ...formulario, Nombre: e.target.value })}
        required
        />
    </label>

    <label>
        Descripción:
        <textarea
        value={formulario.Descripcion}
        onChange={(e) => setFormulario({ ...formulario, Descripcion: e.target.value })}
        required
        />
    </label>

    <label>
        Precio:
        <input
        type="number"
        step="0.01"
        min="0"
        value={formulario.Precio}
        onChange={(e) => setFormulario({ ...formulario, Precio: parseFloat(e.target.value) })}
        required
        />
    </label>

    <label>
        Tipo de Plan:
        <select
        value={formulario.Plan}
        onChange={(e) => setFormulario({ ...formulario, Plan: e.target.value })}
        required
        >
        <option value="">Seleccione</option>
        <option value="Mensual">Mensual</option>
        <option value="Anual">Anual</option>
        <option value="Trimestral">Trimestral</option>
        <option value="Semestral">Semestral</option>
        </select>
    </label>

    <label>
        Tipo de Servicio:
        <select
        value={formulario.ID_TServicio}
        onChange={(e) => setFormulario({ ...formulario, ID_TServicio: parseInt(e.target.value) })}
        required
        >
        <option value="">Seleccione</option>
        {tiposServicios.map((t) => (
            <option key={t.ID} value={t.ID}>{t.Nombre}</option>
        ))}
        </select>
    </label>

    <div className="form-buttons">
        <button type="submit" className="btn-guardar">
        {formulario.ID ? "Actualizar" : "Guardar"}
        </button>
        {formulario.ID && (
        <button type="button" className="btn-cancelar" onClick={resetFormulario}>
            Cancelar
        </button>
        )}
    </div>
    </form>
</div>
);
};

export default Servicios;