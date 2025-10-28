import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import { toast } from 'react-toastify';
import { FiArrowLeft } from 'react-icons/fi';
import { clientesApi } from '../../services/api';

const ClienteNuevo = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    empresa: '',
    email: '',
    telefono: '',
    cargo: '',
    direccion: '',
  });

  const crearMutation = useMutation(
    (data) => clientesApi.crear(data),
    {
      onSuccess: () => {
        toast.success('Cliente creado exitosamente');
        navigate('/clientes');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Error al crear cliente');
      },
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    crearMutation.mutate(formData);
  };

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => navigate('/clientes')}>
          <FiArrowLeft /> Volver
        </button>
        <h1>Nuevo Cliente</h1>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Nombre *</label>
              <input
                type="text"
                name="nombre"
                className="form-control"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Empresa *</label>
              <input
                type="text"
                name="empresa"
                className="form-control"
                value={formData.empresa}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input
                type="tel"
                name="telefono"
                className="form-control"
                value={formData.telefono}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cargo</label>
              <input
                type="text"
                name="cargo"
                className="form-control"
                value={formData.cargo}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dirección</label>
              <input
                type="text"
                name="direccion"
                className="form-control"
                value={formData.direccion}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={crearMutation.isLoading}
            >
              {crearMutation.isLoading ? 'Creando...' : 'Crear Cliente'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/clientes')}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClienteNuevo;

