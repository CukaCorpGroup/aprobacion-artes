import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea una fecha para mostrar
 */
export const formatearFecha = (fecha, formato = 'dd/MM/yyyy') => {
  if (!fecha) return '-';
  try {
    const fechaObj = typeof fecha === 'string' ? parseISO(fecha) : fecha;
    return format(fechaObj, formato, { locale: es });
  } catch (error) {
    return '-';
  }
};

/**
 * Formatea una fecha con hora
 */
export const formatearFechaHora = (fecha) => {
  return formatearFecha(fecha, 'dd/MM/yyyy HH:mm');
};

/**
 * Obtiene el color del badge según el estado
 */
export const obtenerColorEstado = (estado) => {
  const colores = {
    pendiente_revision: 'secondary',
    en_revision_tecnica: 'info',
    pendiente_envio: 'warning',
    enviado_cliente: 'info',
    aprobado: 'success',
    rechazado: 'danger',
    vencido: 'danger',
    're_planificado': 'warning',
    con_waiver: 'warning',
    cancelado: 'secondary',
  };
  return colores[estado] || 'secondary';
};

/**
 * Obtiene el texto legible del estado
 */
export const obtenerTextoEstado = (estado) => {
  const textos = {
    pendiente_revision: 'Pendiente Revisión',
    en_revision_tecnica: 'En Revisión Técnica',
    pendiente_envio: 'Pendiente Envío',
    enviado_cliente: 'Enviado a Cliente',
    aprobado: 'Aprobado',
    rechazado: 'Rechazado',
    vencido: 'Vencido',
    're_planificado': 'Re-planificado',
    con_waiver: 'Con Waiver',
    cancelado: 'Cancelado',
  };
  return textos[estado] || estado;
};

/**
 * Obtiene el color según los días restantes
 */
export const obtenerColorDiasRestantes = (dias) => {
  if (dias <= 0) return 'danger';
  if (dias <= 2) return 'danger';
  if (dias <= 5) return 'warning';
  return 'success';
};

/**
 * Obtiene el ícono según los días restantes
 */
export const obtenerIconoDiasRestantes = (dias) => {
  if (dias <= 0) return '🚨';
  if (dias <= 2) return '🔴';
  if (dias <= 5) return '🟡';
  return '🟢';
};

/**
 * Formatea el tamaño de archivo
 */
export const formatearTamanoArchivo = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Obtiene el color de la prioridad
 */
export const obtenerColorPrioridad = (prioridad) => {
  const colores = {
    baja: 'secondary',
    media: 'info',
    alta: 'warning',
    urgente: 'danger',
  };
  return colores[prioridad] || 'secondary';
};

/**
 * Valida un email
 */
export const validarEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Trunca un texto
 */
export const truncarTexto = (texto, longitud = 50) => {
  if (!texto) return '';
  if (texto.length <= longitud) return texto;
  return texto.substring(0, longitud) + '...';
};

/**
 * Descarga un archivo
 */
export const descargarArchivo = (blob, nombreArchivo) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

