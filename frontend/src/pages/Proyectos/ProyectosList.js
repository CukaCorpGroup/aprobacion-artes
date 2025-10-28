import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { proyectosApi } from '../../services/api';
import { formatearFecha, obtenerColorEstado, obtenerTextoEstado } from '../../utils/helpers';
import './Proyectos.css';

const ProyectosList = () => {
  const [filtros, setFiltros] = useState({
    estado: '',
    buscar: '',
    pagina: 1,
  });

  const { data, isLoading } = useQuery(
    ['proyectos', filtros],
    () => proyectosApi.obtenerTodos(filtros).then(res => res.data),
    { keepPreviousData: true }
  );

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor, pagina: 1 }));
  };

  if (isLoading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const proyectos = data?.proyectos || [];
  const paginacion = data?.paginacion || {};

  return (
    <div className="proyectos-list">
      <div className="page-header flex-between">
        <div>
          <h1>Proyectos</h1>
          <p>Gestión de proyectos y seguimiento de aprobaciones</p>
        </div>
        <Link to="/proyectos/nuevo" className="btn btn-primary">
          <FiPlus /> Nuevo Proyecto
        </Link>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="filtros-grid">
          <div className="form-group">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por número o producto..."
              value={filtros.buscar}
              onChange={(e) => handleFiltroChange('buscar', e.target.value)}
            />
          </div>
          <div className="form-group">
            <select
              className="form-control"
              value={filtros.estado}
              onChange={(e) => handleFiltroChange('estado', e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="pendiente_revision">Pendiente Revisión</option>
              <option value="en_revision_tecnica">En Revisión Técnica</option>
              <option value="enviado_cliente">Enviado a Cliente</option>
              <option value="aprobado">Aprobado</option>
              <option value="vencido">Vencido</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de proyectos */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Producto</th>
                <th>Fecha Límite</th>
                <th>Estado</th>
                <th>Días Restantes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proyectos.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No se encontraron proyectos
                  </td>
                </tr>
              ) : (
                proyectos.map((proyecto) => (
                  <tr key={proyecto._id}>
                    <td><strong>{proyecto.numeroProyecto}</strong></td>
                    <td>{proyecto.cliente?.nombre || '-'}</td>
                    <td>{proyecto.nombreProducto}</td>
                    <td>{formatearFecha(proyecto.fechaLimiteAprobacion)}</td>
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
                        Ver Detalle
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {paginacion.totalPaginas > 1 && (
          <div className="paginacion">
            <button
              className="btn btn-sm"
              disabled={filtros.pagina === 1}
              onClick={() => handleFiltroChange('pagina', filtros.pagina - 1)}
            >
              Anterior
            </button>
            <span>Página {filtros.pagina} de {paginacion.totalPaginas}</span>
            <button
              className="btn btn-sm"
              disabled={filtros.pagina === paginacion.totalPaginas}
              onClick={() => handleFiltroChange('pagina', filtros.pagina + 1)}
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const obtenerColorDias = (dias) => {
  if (dias <= 0) return 'danger';
  if (dias <= 2) return 'danger';
  if (dias <= 5) return 'warning';
  return 'success';
};

export default ProyectosList;
