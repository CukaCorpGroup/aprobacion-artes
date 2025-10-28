import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';
import { toast } from 'react-toastify';
import { FiArrowLeft } from 'react-icons/fi';
import { proyectosApi, clientesApi } from '../../services/api';
import './Proyectos.css';

const ProyectoNuevo = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    clienteId: '',
    nombreProducto: '',
    descripcion: '',
    tipoArte: 'nuevo',
    responsable: '',
    prioridad: 'media',
  });

  const { data: clientesData } = useQuery(
    'clientes',
    () => clientesApi.obtenerTodos({ limite: 100 }).then(res => res.data)
  );

  const crearMutation = useMutation(
    (data) => proyectosApi.crear(data),
    {
      onSuccess: (response) => {
        toast.success('Proyecto creado exitosamente');
        navigate(`/proyectos/${response.data.proyecto._id}`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Error al crear proyecto');
      },
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.clienteId || !formData.nombreProducto || !formData.responsable) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    crearMutation.mutate({
      ...formData,
      datosFormulario: {
        tipoArte: formData.tipoArte,
      },
    });
  };

  const clientes = clientesData?.clientes || [];

  return (
    <div className="proyecto-nuevo">
      <div className="page-header">
        <button className="btn btn-outline" onClick={() => navigate('/proyectos')}>
          <FiArrowLeft /> Volver
        </button>
        <h1>Nuevo Proyecto</h1>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Cliente *</label>
            <select
              name="clienteId"
              className="form-control"
              value={formData.clienteId}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione un cliente</option>
              {clientes.map(cliente => (
                <option key={cliente._id} value={cliente._id}>
                  {cliente.nombre} - {cliente.empresa}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Nombre del Producto *</label>
            <input
              type="text"
              name="nombreProducto"
              className="form-control"
              value={formData.nombreProducto}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea
              name="descripcion"
              className="form-control"
              rows="4"
              value={formData.descripcion}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">Tipo de Arte *</label>
              <select
                name="tipoArte"
                className="form-control"
                value={formData.tipoArte}
                onChange={handleChange}
                required
              >
                <option value="nuevo">Nuevo</option>
                <option value="repetitivo">Repetitivo</option>
                <option value="modificacion">Modificación</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Responsable *</label>
              <input
                type="text"
                name="responsable"
                className="form-control"
                value={formData.responsable}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Prioridad</label>
              <select
                name="prioridad"
                className="form-control"
                value={formData.prioridad}
                onChange={handleChange}
              >
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={crearMutation.isLoading}
            >
              {crearMutation.isLoading ? 'Creando...' : 'Crear Proyecto'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/proyectos')}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProyectoNuevo;

