import '../vcss/pcontrol.css'; 
const PanelControl = () => {
return (
<div className="panel-container">
    <h2 className="panel-title">Panel de Control</h2>
    <div className="metrics-grid">
    {/* Sección 1: Número de usuarios */}
    <div className="metric-section users-section">
        <div className="metric-content">
        <h3>Número de Usuarios</h3>
        <img src="src/imgs/users.jpg" alt="Usuarios" className="metric-image" />
        </div>
    </div>

    {/* Sección 2: Servicios más suscritos */}
    <div className="metric-section services-section">
        <div className="metric-content">
        <h3>Servicios Populares</h3>
        <img src="src/imgs/servs.jpg" alt="Servicios" className="metric-image" />
        
        </div>
    </div>

    {/* Sección 3: Ingresos por mes */}
    <div className="metric-section income-section">
        <div className="metric-content">
        <h3>Ingresos Mensuales</h3>
        <img src="src/imgs/ingr.jpg" alt="Ingresos" className="metric-image" />
        
        </div>
    </div>

    {/* Sección 4: Suscripciones */}
    <div className="metric-section subscriptions-section">
        <div className="metric-content">
        <h3>Suscripciones</h3>
        <img src="src/imgs/sus.jpg" alt="Suscripciones" className="metric-image" />
        
        </div>
    </div>
    </div>
</div>
);
};

export default PanelControl;