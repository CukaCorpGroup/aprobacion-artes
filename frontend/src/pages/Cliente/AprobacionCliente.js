import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { toast } from 'react-toastify';
import { FiCheck, FiX, FiAlertCircle } from 'react-icons/fi';
import { proyectosApi, artesApi } from '../../services/api';
import { formatearFecha } from '../../utils/helpers';
import './AprobacionCliente.css';

const AprobacionCliente = () => {
  const { id } = useParams();
  const [decision, setDecision] = useState(null);
  const [comentarios, setComentarios] = useState('');
  const [cambiosSolicitados, setCambiosSolicitados] = useState('');

  const { data: proyectoData, isLoading } = useQuery(
    ['proyecto-cliente', id],
    () => proyectosApi.obtenerPorId(id).then(res => res.data)
  );

  const { data: artesData } = useQuery(
    ['artes-cliente', id],
    () => artesApi.obtenerPorProyecto(id).then(res => res.data),
    { enabled: !!id }
  );

  const aprobarMutation = useMutation(
    (data) => artesApi.procesarAprobacion(artesData.artes[0]?._id, data),
    {
      onSuccess: () => {
        toast.success('Decisión registrada exitosamente');
        setDecision('enviado');
      },
      onError: () => {
        toast.error('Error al procesar la decisión');
      },
    }
  );

  const handleSubmit = (aprobado) => {
    if (!aprobado && !cambiosSolicitados.trim()) {
      toast.error('Por favor indique los cambios solicitados');
      return;
    }

    aprobarMutation.mutate({
      aprobado,
      comentarios,
      cambiosSolicitados: aprobado ? null : cambiosSolicitados,
      aprobadoPor: proyecto?.cliente?.nombre || 'Cliente',
    });
  };

  if (isLoading) {
    return (
      <div className="cliente-aprobacion-loading">
        <div className="spinner"></div>
        <p>Cargando información...</p>
      </div>
    );
  }

  const proyecto = proyectoData?.proyecto;
  const estadoDias = proyectoData?.estadoDias;
  // const artes = artesData?.artes || []; // No se usa actualmente

  if (!proyecto) {
    return (
      <div className="cliente-aprobacion-error">
        <FiAlertCircle size={48} />
        <h2>Proyecto no encontrado</h2>
        <p>El enlace puede haber expirado o ser inválido.</p>
      </div>
    );
  }

  if (decision === 'enviado') {
    return (
      <div className="cliente-aprobacion-success">
        <FiCheck size={64} color="#27ae60" />
        <h2>¡Gracias por su respuesta!</h2>
        <p>Su decisión ha sido registrada correctamente.</p>
        <p>Nos pondremos en contacto con usted a la brevedad.</p>
      </div>
    );
  }

  return (
    <div className="cliente-aprobacion">
      <div className="aprobacion-header">
        <div className="logo">
          <h1>Sistema de Aprobación de Artes</h1>
        </div>
      </div>

      <div className="aprobacion-content">
        <div className="aprobacion-card">
          <h2>Aprobación de Arte</h2>
          <p className="subtitle">Por favor revise el arte y tome una decisión</p>

          {/* Información del proyecto */}
          <div className="info-section">
            <div className="info-row">
              <span className="label">Proyecto:</span>
              <span className="value">{proyecto.numeroProyecto}</span>
            </div>
            <div className="info-row">
              <span className="label">Producto:</span>
              <span className="value">{proyecto.nombreProducto}</span>
            </div>
            <div className="info-row">
              <span className="label">Fecha Límite:</span>
              <span className="value">{formatearFecha(proyecto.fechaLimiteAprobacion)}</span>
            </div>
            <div className="info-row">
              <span className="label">Días Restantes:</span>
              <span className={`value ${estadoDias?.diasRestantes <= 2 ? 'urgente' : ''}`}>
                {estadoDias?.diasRestantes || 0} días hábiles
              </span>
            </div>
          </div>

          {/* Alerta de plazo */}
          <div className="alert-plazo">
            <FiAlertCircle />
            <div>
              <strong>IMPORTANTE - Plazo de Aprobación:</strong>
              <p>
                El Cliente entregará artes finales en un plazo de 10 días hábiles posteriores a la proforma. 
                La fecha de despacho se confirmará tras la aprobación de artes y emisión de OP. 
                En caso de no cumplir el plazo, la fecha se re-planificará según la carga y lead times de proveedores. 
                Excepciones podrán concederse mediante waiver ejecutivo sin autorizar producción sin artes aprobados.
              </p>
            </div>
          </div>

          {/* Formulario de decisión */}
          <div className="decision-section">
            <div className="form-group">
              <label className="form-label">Comentarios</label>
              <textarea
                className="form-control"
                rows="3"
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
                placeholder="Comentarios adicionales (opcional)"
              />
            </div>

            {decision === 'rechazar' && (
              <div className="form-group">
                <label className="form-label">Cambios Solicitados *</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={cambiosSolicitados}
                  onChange={(e) => setCambiosSolicitados(e.target.value)}
                  placeholder="Por favor detalle los cambios que desea realizar..."
                  required
                />
              </div>
            )}

            <div className="decision-buttons">
              {decision === 'aprobar' ? (
                <>
                  <button
                    className="btn-decision btn-success-decision"
                    onClick={() => handleSubmit(true)}
                    disabled={aprobarMutation.isLoading}
                  >
                    <FiCheck />
                    {aprobarMutation.isLoading ? 'Procesando...' : 'Confirmar Aprobación'}
                  </button>
                  <button
                    className="btn-decision btn-cancel"
                    onClick={() => setDecision(null)}
                  >
                    Cancelar
                  </button>
                </>
              ) : decision === 'rechazar' ? (
                <>
                  <button
                    className="btn-decision btn-danger-decision"
                    onClick={() => handleSubmit(false)}
                    disabled={aprobarMutation.isLoading}
                  >
                    <FiX />
                    {aprobarMutation.isLoading ? 'Procesando...' : 'Confirmar Rechazo'}
                  </button>
                  <button
                    className="btn-decision btn-cancel"
                    onClick={() => setDecision(null)}
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="btn-decision btn-success"
                    onClick={() => setDecision('aprobar')}
                  >
                    <FiCheck />
                    Aprobar Arte
                  </button>
                  <button
                    className="btn-decision btn-danger"
                    onClick={() => setDecision('rechazar')}
                  >
                    <FiX />
                    Solicitar Cambios
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="aprobacion-footer">
        <p>© 2025 Sistema de Aprobación de Artes - Departamento Técnico de Insumos</p>
      </div>
    </div>
  );
};

export default AprobacionCliente;
