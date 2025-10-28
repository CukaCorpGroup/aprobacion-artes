import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { FiPlus, FiEye, FiSend, FiCheckCircle } from 'react-icons/fi';
import { proformasApi } from '../../services/api';
import './Proformas.css';

const ProformasList = () => {
  const [searchParams] = useSearchParams();
  const estadoInicial = searchParams.get('estado') || '';
  
  const [filtros, setFiltros] = useState({
    estado: estadoInicial,
    buscar: '',
  });

  const { data, isLoading, error } = useQuery(
    ['proformas', filtros],
    () => proformasApi.obtenerTodas(filtros).then(res => res.data),
    {
      retry: false,
      staleTime: 30000, // 30 segundos
    }
  );

  const proformas = data?.proformas || [];

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
  };

  const obtenerTextoEstado = (estado) => {
    const estados = {
      pendiente: 'Pendiente',
      enviada: 'Enviada',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
      vencida: 'Vencida',
      cancelada: 'Cancelada',
    };
    return estados[estado] || estado;
  };

  const obtenerColorEstado = (estado) => {
    const colores = {
      pendiente: 'secondary',
      enviada: 'info',
      aprobada: 'success',
      rechazada: 'danger',
      vencida: 'danger',
      cancelada: 'secondary',
    };
    return colores[estado] || 'secondary';
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatearMoneda = (valor) => {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
    }).format(valor);
  };

  if (error) {
    return (
      <div className="proformas-list">
        <div className="page-header">
          <div>
            <h1>Proformas</h1>
            <p>Gestión de proformas y cotizaciones</p>
          </div>
          <Link to="/proformas/nuevo" className="btn btn-primary">
            <FiPlus /> Nueva Proforma
          </Link>
        </div>

        <div className="card" style={{padding: '40px', textAlign: 'center'}}>
          <div style={{fontSize: '48px', marginBottom: '16px'}}>⚠️</div>
          <h3>MongoDB no está disponible</h3>
          <p style={{color: '#666', marginTop: '8px'}}>
            Instala y configura MongoDB para ver las proformas.
          </p>
          <p style={{color: '#666', fontSize: '14px', marginTop: '16px'}}>
            Consulta la documentación en TRACKING_PEDIDOS.md para más información.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="proformas-list">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Proformas</h1>
          <p>Gestión de proformas y cotizaciones</p>
        </div>
        <Link to="/proformas/nuevo" className="btn btn-primary">
          <FiPlus /> Nueva Proforma
        </Link>
      </div>

      {/* Filtros */}
      <div className="card filters-card">
        <div className="filters-grid">
          <div className="filter-group">
            <label>Estado</label>
            <select
              value={filtros.estado}
              onChange={(e) => handleFiltroChange('estado', e.target.value)}
              className="form-control"
            >
              <option value="">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="enviada">Enviada</option>
              <option value="aprobada">Aprobada</option>
              <option value="rechazada">Rechazada</option>
              <option value="vencida">Vencida</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Buscar</label>
            <input
              type="text"
              placeholder="Buscar por número o cliente..."
              value={filtros.buscar}
              onChange={(e) => handleFiltroChange('buscar', e.target.value)}
              className="form-control"
            />
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando proformas...</p>
        </div>
      )}

      {/* Lista de Proformas */}
      {!isLoading && (
        <>
          {proformas.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-icon">📄</div>
              <h3>No hay proformas</h3>
              <p>
                {filtros.estado || filtros.buscar
                  ? 'No se encontraron proformas con los filtros aplicados.'
                  : 'Aún no hay proformas registradas. Crea la primera.'}
              </p>
              <Link to="/proformas/nuevo" className="btn btn-primary">
                <FiPlus /> Nueva Proforma
              </Link>
            </div>
          ) : (
            <>
              <div className="results-header">
                <p>
                  Mostrando <strong>{proformas.length}</strong> proforma(s)
                  {filtros.estado && ` en estado "${obtenerTextoEstado(filtros.estado)}"`}
                </p>
              </div>

              <div className="proformas-grid">
                {proformas.map((proforma) => (
                  <div key={proforma._id} className="proforma-card">
                    <div className="proforma-header">
                      <div>
                        <h3>{proforma.numeroProforma}</h3>
                        <p className="proforma-cliente">
                          {proforma.cliente?.nombre || 'Cliente no disponible'}
                        </p>
                      </div>
                      <span className={`badge badge-${obtenerColorEstado(proforma.estado)}`}>
                        {obtenerTextoEstado(proforma.estado)}
                      </span>
                    </div>

                    <div className="proforma-body">
                      <div className="proforma-info">
                        <span className="info-label">Items:</span>
                        <span className="info-value">{proforma.items?.length || 0} producto(s)</span>
                      </div>
                      
                      <div className="proforma-info">
                        <span className="info-label">Total:</span>
                        <span className="info-value total-amount">
                          {formatearMoneda(proforma.total)}
                        </span>
                      </div>

                      <div className="proforma-info">
                        <span className="info-label">Emisión:</span>
                        <span className="info-value">{formatearFecha(proforma.fechaEmision)}</span>
                      </div>

                      <div className="proforma-info">
                        <span className="info-label">Válida hasta:</span>
                        <span className="info-value">
                          {formatearFecha(proforma.fechaValidez)}
                          {proforma.diasRestantesValidez !== undefined && (
                            <span className={`dias-restantes ${proforma.diasRestantesValidez <= 3 ? 'urgente' : ''}`}>
                              {' '}({proforma.diasRestantesValidez} días)
                            </span>
                          )}
                        </span>
                      </div>

                      {proforma.trackingIniciado && (
                        <div className="tracking-badge">
                          <FiCheckCircle /> Tracking iniciado
                        </div>
                      )}
                    </div>

                    <div className="proforma-footer">
                      <Link 
                        to={`/proformas/${proforma._id}`} 
                        className="btn btn-sm btn-outline"
                      >
                        <FiEye /> Ver Detalle
                      </Link>
                      
                      {proforma.estado === 'aprobada' && !proforma.trackingIniciado && (
                        <button className="btn btn-sm btn-primary">
                          <FiSend /> Iniciar Tracking
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ProformasList;
