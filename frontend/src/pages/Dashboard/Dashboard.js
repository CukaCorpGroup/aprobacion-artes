import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FiFolder, FiClock, FiAlertTriangle, FiCheckCircle, FiFileText 
} from 'react-icons/fi';
import { proyectosApi, proformasApi } from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { data: estadisticas, isLoading: loadingEstadisticas, error: errorEstadisticas } = useQuery(
    'estadisticas',
    () => proyectosApi.obtenerEstadisticas().then(res => res.data),
    {
      retry: false,
      staleTime: 30000, // 30 segundos
    }
  );

  const { data: estadisticasProformas, isLoading: loadingProformas, error: errorProformas } = useQuery(
    'estadisticas-proformas',
    () => proformasApi.obtenerEstadisticas().then(res => res.data),
    {
      retry: false,
      staleTime: 30000, // 30 segundos
    }
  );

  const { data: proyectosData, isLoading: loadingProyectos, error: errorProyectos } = useQuery(
    ['proyectos', { limite: 10 }],
    () => proyectosApi.obtenerTodos({ limite: 10 }).then(res => res.data),
    {
      retry: false,
      staleTime: 30000, // 30 segundos
    }
  );

  // Mostrar el dashboard inmediatamente, incluso si hay errores
  const proyectosRecientes = proyectosData?.proyectos || [];
  const hayErrores = errorEstadisticas || errorProformas || errorProyectos;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard - Tracking de Pedidos</h1>
        <p>Vista general del sistema de tracking y aprobación de artes</p>
      </div>

      {/* Alerta general si MongoDB no está disponible */}
      {hayErrores && (
        <div className="card" style={{padding: '20px', backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b', marginBottom: '24px'}}>
          <p style={{margin: 0, color: '#92400e'}}>
            ⚠️ <strong>MongoDB no está disponible.</strong> Instala MongoDB para ver datos reales. 
            <a href="#instalar" style={{marginLeft: '8px', color: '#92400e', textDecoration: 'underline'}}>
              Ver instrucciones
            </a>
          </p>
        </div>
      )}

      {/* Sección Proformas */}
      <div className="section-header">
        <h2>📄 Proformas</h2>
        <Link to="/proformas" className="btn btn-sm btn-primary">Ver Todas</Link>
      </div>
      
      {loadingProformas ? (
        <div style={{padding: '40px', textAlign: 'center'}}>
          <div className="spinner" style={{margin: '0 auto'}}></div>
        </div>
      ) : errorProformas ? (
        <div className="stats-grid grid grid-4">
          {[0, 0, 0, 0].map((_, i) => (
            <div key={i} className="stat-card" style={{opacity: 0.5}}>
              <div className="stat-icon info">
                <FiFileText />
              </div>
              <div className="stat-content">
                <h3>--</h3>
                <p>Sin datos</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="stats-grid grid grid-4">
          <Link to="/proformas?estado=pendiente" className="stat-card-link">
            <div className="stat-card">
              <div className="stat-icon info">
                <FiFileText />
              </div>
              <div className="stat-content">
                <h3>{estadisticasProformas?.pendientes || 0}</h3>
                <p>Proformas Pendientes</p>
              </div>
            </div>
          </Link>

          <Link to="/proformas?estado=aprobada" className="stat-card-link">
            <div className="stat-card">
              <div className="stat-icon success">
                <FiCheckCircle />
              </div>
              <div className="stat-content">
                <h3>{estadisticasProformas?.aprobadas || 0}</h3>
                <p>Aprobadas</p>
              </div>
            </div>
          </Link>

          <Link to="/proformas" className="stat-card-link">
            <div className="stat-card">
              <div className="stat-icon warning">
                <FiAlertTriangle />
              </div>
              <div className="stat-content">
                <h3>{estadisticasProformas?.porVencer || 0}</h3>
                <p>Por Vencer (3 días)</p>
              </div>
            </div>
          </Link>

          <Link to="/proformas?estado=aprobada" className="stat-card-link">
            <div className="stat-card">
              <div className="stat-icon primary">
                <FiFolder />
              </div>
              <div className="stat-content">
                <h3>{estadisticasProformas?.sinTrackingIniciado || 0}</h3>
                <p>Sin Tracking Iniciado</p>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Sección Aprobación de Artes */}
      <div className="section-header" style={{marginTop: '32px'}}>
        <h2>🎨 Aprobación de Artes</h2>
        <Link to="/proyectos" className="btn btn-sm btn-primary">Ver Todos</Link>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="stats-grid grid grid-4">
        <div className="stat-card">
          <div className="stat-icon primary">
            <FiFolder />
          </div>
          <div className="stat-content">
            <h3>{estadisticas?.total || 0}</h3>
            <p>Proyectos Totales</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <FiClock />
          </div>
          <div className="stat-content">
            <h3>{estadisticas?.pendientesAprobacion || 0}</h3>
            <p>Pendientes Aprobación</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon danger">
            <FiAlertTriangle />
          </div>
          <div className="stat-content">
            <h3>{estadisticas?.vencidos || 0}</h3>
            <p>Vencidos</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">
            <FiCheckCircle />
          </div>
          <div className="stat-content">
            <h3>
              {estadisticas?.porEstado?.find(e => e._id === 'aprobado')?.cantidad || 0}
            </h3>
            <p>Aprobados</p>
          </div>
        </div>
      </div>

      {/* Distribución por estado */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Proyectos por Estado</h2>
          </div>
          <div className="estado-list">
            {estadisticas?.porEstado?.map((item) => (
              <div key={item._id} className="estado-item">
                <span className="estado-label">
                  {obtenerTextoEstado(item._id)}
                </span>
                <span className={`badge badge-${obtenerColorEstado(item._id)}`}>
                  {item.cantidad}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Información Adicional</h2>
          </div>
          <div className="info-list">
            <div className="info-item">
              <span>Con Waiver Aprobado:</span>
              <strong>{estadisticas?.conWaiver || 0}</strong>
            </div>
            <div className="info-item">
              <span>Re-planificados:</span>
              <strong>{estadisticas?.rePlanificados || 0}</strong>
            </div>
            <div className="info-item">
              <span>Últimos 30 días:</span>
              <strong>{estadisticas?.pendientesAprobacion || 0}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Proyectos recientes */}
      <div className="card">
        <div className="card-header flex-between">
          <h2 className="card-title">Proyectos Recientes</h2>
          <Link to="/proyectos" className="btn btn-sm btn-primary">
            Ver Todos
          </Link>
        </div>
        
        {loadingProyectos ? (
          <div style={{padding: '40px', textAlign: 'center'}}>
            <div className="spinner" style={{margin: '0 auto'}}></div>
            <p>Cargando proyectos...</p>
          </div>
        ) : errorProyectos ? (
          <p className="text-center" style={{padding: '40px', color: '#666'}}>
            No se pueden cargar los proyectos. MongoDB no está disponible.
          </p>
        ) : proyectosRecientes.length === 0 ? (
          <p className="text-center">No hay proyectos registrados</p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Estado</th>
                  <th>Días Restantes</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proyectosRecientes.map((proyecto) => (
                  <tr key={proyecto._id}>
                    <td>{proyecto.numeroProyecto}</td>
                    <td>{proyecto.cliente?.nombre || '-'}</td>
                    <td>{proyecto.nombreProducto}</td>
                    <td>
                      <span className={`badge badge-${obtenerColorEstado(proyecto.estado)}`}>
                        {obtenerTextoEstado(proyecto.estado)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${obtenerColorDias(proyecto.diasHabilesRestantes)}`}>
                        {proyecto.diasHabilesRestantes || 0} días
                      </span>
                    </td>
                    <td>
                      <Link to={`/proyectos/${proyecto._id}`} className="btn btn-sm btn-primary">
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Funciones auxiliares
const obtenerTextoEstado = (estado) => {
  const textos = {
    pendiente_revision: 'Pendiente Revisión',
    en_revision_tecnica: 'En Revisión Técnica',
    pendiente_envio: 'Pendiente Envío',
    enviado_cliente: 'Enviado a Cliente',
    aprobado: 'Aprobado',
    rechazado: 'Rechazado',
    vencido: 'Vencido',
    're_planificado': 'Re-planificado',
    con_waiver: 'Con Waiver',
    cancelado: 'Cancelado',
  };
  return textos[estado] || estado;
};

const obtenerColorEstado = (estado) => {
  const colores = {
    pendiente_revision: 'secondary',
    en_revision_tecnica: 'info',
    pendiente_envio: 'warning',
    enviado_cliente: 'info',
    aprobado: 'success',
    rechazado: 'danger',
    vencido: 'danger',
    're_planificado': 'warning',
    con_waiver: 'warning',
    cancelado: 'secondary',
  };
  return colores[estado] || 'secondary';
};

const obtenerColorDias = (dias) => {
  if (dias <= 0) return 'danger';
  if (dias <= 2) return 'danger';
  if (dias <= 5) return 'warning';
  return 'success';
};

export default Dashboard;

