import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiAlertCircle } from 'react-icons/fi';
import { proyectosApi } from '../../services/api';
import { formatearFecha, obtenerColorEstado, obtenerTextoEstado } from '../../utils/helpers';
import './Proyectos.css';

const ProyectoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // const [tabActivo, setTabActivo] = useState('general'); // Para implementar tabs en el futuro
  const [modalWaiver, setModalWaiver] = useState(false);
  const [modalReplanificar, setModalReplanificar] = useState(false);

  // Manejar modales (implementación simple)
  React.useEffect(() => {
    if (modalWaiver) {
      toast.info('Funcionalidad de Waiver en desarrollo. Contacte al administrador.');
      setModalWaiver(false);
    }
  }, [modalWaiver]);

  React.useEffect(() => {
    if (modalReplanificar) {
      toast.info('Funcionalidad de Re-planificación en desarrollo. Contacte al administrador.');
      setModalReplanificar(false);
    }
  }, [modalReplanificar]);

  const { data, isLoading } = useQuery(
    ['proyecto', id],
    () => proyectosApi.obtenerPorId(id).then(res => res.data)
  );

  const actualizarEstadoMutation = useMutation(
    ({ estado, notas }) => proyectosApi.actualizarEstado(id, { estado, notas }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['proyecto', id]);
        toast.success('Estado actualizado correctamente');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Error al actualizar estado');
      },
    }
  );

  if (isLoading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const proyecto = data?.proyecto;
  const estadoDias = data?.estadoDias;

  if (!proyecto) {
    return (
      <div className="alert alert-danger">
        Proyecto no encontrado
      </div>
    );
  }

  const cambiarEstado = (nuevoEstado) => {
    if (window.confirm(`¿Desea cambiar el estado a "${obtenerTextoEstado(nuevoEstado)}"?`)) {
      actualizarEstadoMutation.mutate({ estado: nuevoEstado, notas: '' });
    }
  };

  return (
    <div className="proyecto-detalle">
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => navigate('/proyectos')}>
          <FiArrowLeft /> Volver
        </button>
        <h1>Proyecto {proyecto.numeroProyecto}</h1>
      </div>

      {/* Alerta de estado */}
      {estadoDias?.estaVencido && (
        <div className="alert alert-danger">
          <FiAlertCircle />
          <div>
            <strong>PROYECTO VENCIDO</strong>
            <p>{estadoDias.mensaje}</p>
          </div>
        </div>
      )}

      {estadoDias?.estaPorVencer && (
        <div className="alert alert-warning">
          <FiAlertCircle />
          <div>
            <strong>PROYECTO POR VENCER</strong>
            <p>{estadoDias.mensaje}</p>
          </div>
        </div>
      )}

      {/* Información general */}
      <div className="card">
        <div className="card-header flex-between">
          <h2>Información General</h2>
          <span className={`badge badge-${obtenerColorEstado(proyecto.estado)}`}>
            {obtenerTextoEstado(proyecto.estado)}
          </span>
        </div>

        <div className="proyecto-info-grid">
          <div className="info-field">
            <label>Cliente</label>
            <div className="value">{proyecto.cliente?.nombre || '-'}</div>
          </div>
          <div className="info-field">
            <label>Empresa</label>
            <div className="value">{proyecto.cliente?.empresa || '-'}</div>
          </div>
          <div className="info-field">
            <label>Producto</label>
            <div className="value">{proyecto.nombreProducto}</div>
          </div>
          <div className="info-field">
            <label>Tipo de Arte</label>
            <div className="value">{proyecto.datosFormulario?.tipoArte || '-'}</div>
          </div>
          <div className="info-field">
            <label>Fecha Proforma</label>
            <div className="value">{formatearFecha(proyecto.fechaProforma)}</div>
          </div>
          <div className="info-field">
            <label>Fecha Límite</label>
            <div className="value">{formatearFecha(proyecto.fechaLimiteAprobacion)}</div>
          </div>
          <div className="info-field">
            <label>Responsable</label>
            <div className="value">{proyecto.responsable}</div>
          </div>
          <div className="info-field">
            <label>Prioridad</label>
            <div className="value">
              <span className={`badge badge-${obtenerColorPrioridad(proyecto.prioridad)}`}>
                {proyecto.prioridad?.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Progreso de días hábiles */}
        <div className="dias-progreso">
          <div className="flex-between">
            <strong>Días Hábiles</strong>
            <span>{estadoDias?.diasTranscurridos || 0} / 10 días</span>
          </div>
          <div className="dias-progreso-bar">
            <div
              className={`dias-progreso-fill ${
                estadoDias?.porcentajeTranscurrido >= 100
                  ? 'danger'
                  : estadoDias?.porcentajeTranscurrido >= 80
                  ? 'warning'
                  : 'success'
              }`}
              style={{ width: `${Math.min(estadoDias?.porcentajeTranscurrido || 0, 100)}%` }}
            />
          </div>
          <div className="flex-between">
            <span className="text-muted">Días restantes: {estadoDias?.diasRestantes || 0}</span>
            <span className="text-muted">{estadoDias?.porcentajeTranscurrido || 0}%</span>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="card">
        <div className="card-header">
          <h2>Acciones</h2>
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-primary"
            onClick={() => cambiarEstado('en_revision_tecnica')}
            disabled={proyecto.estado !== 'pendiente_revision'}
          >
            Iniciar Revisión
          </button>
          <button
            className="btn btn-success"
            onClick={() => cambiarEstado('enviado_cliente')}
            disabled={proyecto.estado !== 'pendiente_envio'}
          >
            Enviar a Cliente
          </button>
          <button
            className="btn btn-warning"
            onClick={() => setModalWaiver(true)}
            disabled={proyecto.estado !== 'vencido'}
          >
            Solicitar Waiver
          </button>
          <button
            className="btn btn-warning"
            onClick={() => setModalReplanificar(true)}
          >
            Re-planificar
          </button>
        </div>
      </div>

      {/* Descripción */}
      {proyecto.descripcion && (
        <div className="card">
          <div className="card-header">
            <h2>Descripción</h2>
          </div>
          <p>{proyecto.descripcion}</p>
        </div>
      )}
    </div>
  );
};

const obtenerColorPrioridad = (prioridad) => {
  const colores = {
    baja: 'secondary',
    media: 'info',
    alta: 'warning',
    urgente: 'danger',
  };
  return colores[prioridad] || 'secondary';
};

export default ProyectoDetalle;
