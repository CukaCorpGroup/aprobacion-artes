import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import './App.css';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard/Dashboard';
import ProyectosList from './pages/Proyectos/ProyectosList';
import ProyectoDetalle from './pages/Proyectos/ProyectoDetalle';
import ProyectoNuevo from './pages/Proyectos/ProyectoNuevo';
import ClientesList from './pages/Clientes/ClientesList';
import ClienteDetalle from './pages/Clientes/ClienteDetalle';
import ClienteNuevo from './pages/Clientes/ClienteNuevo';
import AprobacionCliente from './pages/Cliente/AprobacionCliente';
import ProformasList from './pages/Proformas/ProformasList';

// Configurar React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 0, // No reintentar en caso de error
      staleTime: 5 * 60 * 1000, // 5 minutos
      cacheTime: 10 * 60 * 1000, // 10 minutos
      networkMode: 'offlineFirst', // Usar caché primero
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Routes>
            {/* Redirección de login al dashboard */}
            <Route path="/login" element={<Navigate to="/" replace />} />

            {/* Rutas para el equipo técnico (con layout) */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              
              {/* Proyectos */}
              <Route path="proyectos" element={<ProyectosList />} />
              <Route path="proyectos/nuevo" element={<ProyectoNuevo />} />
              <Route path="proyectos/:id" element={<ProyectoDetalle />} />
              
              {/* Clientes */}
              <Route path="clientes" element={<ClientesList />} />
              <Route path="clientes/nuevo" element={<ClienteNuevo />} />
              <Route path="clientes/:id" element={<ClienteDetalle />} />
              
              {/* Proformas */}
              <Route path="proformas" element={<ProformasList />} />
            </Route>

            {/* Ruta pública para aprobación de clientes (sin layout) */}
            <Route path="/cliente/proyecto/:id" element={<AprobacionCliente />} />
            
            {/* Ruta catch-all para páginas no encontradas */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
