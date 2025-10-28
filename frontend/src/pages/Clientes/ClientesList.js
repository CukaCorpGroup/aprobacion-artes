import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { clientesApi } from '../../services/api';

const ClientesList = () => {
  const [filtros, setFiltros] = useState({ buscar: '', pagina: 1 });

  const { data, isLoading } = useQuery(
    ['clientes', filtros],
    () => clientesApi.obtenerTodos(filtros).then(res => res.data)
  );

  if (isLoading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const clientes = data?.clientes || [];

  return (
    <div>
      <div className="page-header flex-between">
        <div>
          <h1>Clientes</h1>
          <p>Gestión de clientes y contactos</p>
        </div>
        <Link to="/clientes/nuevo" className="btn btn-primary">
          <FiPlus /> Nuevo Cliente
        </Link>
      </div>

      <div className="card">
        <div className="form-group">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar clientes..."
            value={filtros.buscar}
            onChange={(e) => setFiltros({ ...filtros, buscar: e.target.value })}
          />
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Empresa</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente._id}>
                  <td><strong>{cliente.nombre}</strong></td>
                  <td>{cliente.empresa}</td>
                  <td>{cliente.email}</td>
                  <td>{cliente.telefono || '-'}</td>
                  <td>
                    <Link to={`/clientes/${cliente._id}`} className="btn btn-sm btn-primary">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientesList;

