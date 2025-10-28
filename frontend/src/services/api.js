import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000, // Timeout de 5 segundos en lugar de esperar indefinidamente
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// === PROYECTOS ===
export const proyectosApi = {
  obtenerTodos: (params) => api.get('/proyectos', { params }),
  obtenerPorId: (id) => api.get(`/proyectos/${id}`),
  crear: (data) => api.post('/proyectos', data),
  actualizarEstado: (id, data) => api.patch(`/proyectos/${id}/estado`, data),
  agregarNota: (id, data) => api.post(`/proyectos/${id}/notas`, data),
  solicitarWaiver: (id, data) => api.post(`/proyectos/${id}/waiver/solicitar`, data),
  procesarWaiver: (id, data) => api.post(`/proyectos/${id}/waiver/procesar`, data),
  rePlanificar: (id, data) => api.post(`/proyectos/${id}/replanificar`, data),
  obtenerEstadisticas: () => api.get('/proyectos/estadisticas'),
};

// === ARTES ===
export const artesApi = {
  obtenerPorProyecto: (proyectoId) => api.get(`/artes/proyecto/${proyectoId}`),
  obtenerPorId: (id) => api.get(`/artes/${id}`),
  crear: (proyectoId, formData) => 
    api.post(`/artes/proyecto/${proyectoId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  actualizarRevisionGraficos: (id, data) => 
    api.patch(`/artes/${id}/revision/graficos`, data),
  actualizarRevisionNormativa: (id, data) => 
    api.patch(`/artes/${id}/revision/normativa`, data),
  actualizarRevisionEstructura: (id, data) => 
    api.patch(`/artes/${id}/revision/estructura`, data),
  completarRevision: (id, data) => 
    api.post(`/artes/${id}/revision/completar`, data),
  procesarAprobacion: (id, data) => 
    api.post(`/artes/${id}/aprobacion`, data),
  subirArchivos: (id, formData) => 
    api.post(`/artes/${id}/archivos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  descargarArchivo: (id, archivoId) => 
    api.get(`/artes/${id}/archivos/${archivoId}/descargar`, {
      responseType: 'blob',
    }),
};

// === CLIENTES ===
export const clientesApi = {
  obtenerTodos: (params) => api.get('/clientes', { params }),
  obtenerPorId: (id) => api.get(`/clientes/${id}`),
  crear: (data) => api.post('/clientes', data),
  actualizar: (id, data) => api.patch(`/clientes/${id}`, data),
  desactivar: (id) => api.patch(`/clientes/${id}/desactivar`),
  reactivar: (id) => api.patch(`/clientes/${id}/reactivar`),
  buscar: (query) => api.get('/clientes/buscar', { params: { query } }),
};

// === PROFORMAS ===
export const proformasApi = {
  obtenerTodas: (params) => api.get('/proformas', { params }),
  obtenerPorId: (id) => api.get(`/proformas/${id}`),
  crear: (data) => api.post('/proformas', data),
  actualizar: (id, data) => api.patch(`/proformas/${id}`, data),
  enviarAlCliente: (id) => api.post(`/proformas/${id}/enviar`),
  iniciarTracking: (id) => api.post(`/proformas/${id}/iniciar-tracking`),
  aprobar: (id, data) => api.post(`/proformas/${id}/aprobar`, data),
  rechazar: (id, data) => api.post(`/proformas/${id}/rechazar`, data),
  obtenerEstadisticas: () => api.get('/proformas/estadisticas'),
};

export default api;

