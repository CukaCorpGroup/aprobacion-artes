import api from './api';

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

export default proformasApi;

