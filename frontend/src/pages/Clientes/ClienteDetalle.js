import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { FiArrowLeft } from 'react-icons/fi';
import { clientesApi } from '../../services/api';

const ClienteDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery(
    ['cliente', id],
    () => clientesApi.obtenerPorId(id).then(res => res.data)
  );

  if (isLoading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const cliente = data?.cliente;

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => navigate('/clientes')}>
          <FiArrowLeft /> Volver
        </button>
        <h1>{cliente?.nombre}</h1>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Información del Cliente</h2>
        </div>
        <div className="proyecto-info-grid">
          <div className="info-field">
            <label>Nombre</label>
            <div className="value">{cliente?.nombre}</div>
          </div>
          <div className="info-field">
            <label>Empresa</label>
            <div className="value">{cliente?.empresa}</div>
          </div>
          <div className="info-field">
            <label>Email</label>
            <div className="value">{cliente?.email}</div>
          </div>
          <div className="info-field">
            <label>Teléfono</label>
            <div className="value">{cliente?.telefono || '-'}</div>
          </div>
          <div className="info-field">
            <label>Cargo</label>
            <div className="value">{cliente?.cargo || '-'}</div>
          </div>
          <div className="info-field">
            <label>Dirección</label>
            <div className="value">{cliente?.direccion || '-'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClienteDetalle;

