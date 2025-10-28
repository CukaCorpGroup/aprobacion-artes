const moment = require('moment');

/**
 * Días festivos de Ecuador (puedes personalizarlos según tu país)
 * Formato: 'MM-DD'
 */
const diasFestivos = [
  '01-01', // Año Nuevo
  '02-27', // Día de la Democracia
  '04-07', // Viernes Santo (variable)
  '05-01', // Día del Trabajo
  '05-24', // Batalla de Pichincha
  '08-10', // Primer Grito de Independencia
  '10-09', // Independencia de Guayaquil
  '11-02', // Día de los Difuntos
  '11-03', // Independencia de Cuenca
  '12-25', // Navidad
];

/**
 * Verifica si una fecha es día festivo
 * @param {Date} fecha - Fecha a verificar
 * @returns {boolean}
 */
const esDiaFestivo = (fecha) => {
  const fechaMoment = moment(fecha);
  const mesYDia = fechaMoment.format('MM-DD');
  return diasFestivos.includes(mesYDia);
};

/**
 * Verifica si una fecha es fin de semana (sábado o domingo)
 * @param {Date} fecha - Fecha a verificar
 * @returns {boolean}
 */
const esFinDeSemana = (fecha) => {
  const dia = moment(fecha).day();
  return dia === 0 || dia === 6; // 0 = domingo, 6 = sábado
};

/**
 * Verifica si una fecha es día hábil
 * @param {Date} fecha - Fecha a verificar
 * @returns {boolean}
 */
const esDiaHabil = (fecha) => {
  return !esFinDeSemana(fecha) && !esDiaFestivo(fecha);
};

/**
 * Calcula la fecha después de agregar días hábiles
 * @param {Date} fechaInicio - Fecha de inicio
 * @param {number} diasHabiles - Cantidad de días hábiles a agregar
 * @returns {Date}
 */
const agregarDiasHabiles = (fechaInicio, diasHabiles) => {
  let fecha = moment(fechaInicio);
  let diasAgregados = 0;

  while (diasAgregados < diasHabiles) {
    fecha.add(1, 'days');
    if (esDiaHabil(fecha.toDate())) {
      diasAgregados++;
    }
  }

  return fecha.toDate();
};

/**
 * Calcula los días hábiles transcurridos entre dos fechas
 * @param {Date} fechaInicio - Fecha de inicio
 * @param {Date} fechaFin - Fecha de fin (por defecto, hoy)
 * @returns {number}
 */
const calcularDiasHabilesTranscurridos = (fechaInicio, fechaFin = new Date()) => {
  let inicio = moment(fechaInicio);
  const fin = moment(fechaFin);
  let diasHabiles = 0;

  while (inicio.isSameOrBefore(fin, 'day')) {
    if (esDiaHabil(inicio.toDate())) {
      diasHabiles++;
    }
    inicio.add(1, 'days');
  }

  return diasHabiles;
};

/**
 * Calcula los días hábiles restantes hasta una fecha límite
 * @param {Date} fechaLimite - Fecha límite
 * @param {Date} fechaActual - Fecha actual (por defecto, hoy)
 * @returns {number}
 */
const calcularDiasHabilesRestantes = (fechaLimite, fechaActual = new Date()) => {
  let actual = moment(fechaActual);
  const limite = moment(fechaLimite);
  let diasHabiles = 0;

  while (actual.isBefore(limite, 'day')) {
    actual.add(1, 'days');
    if (esDiaHabil(actual.toDate())) {
      diasHabiles++;
    }
  }

  return diasHabiles;
};

/**
 * Obtiene información detallada sobre el estado de los días hábiles
 * @param {Date} fechaInicio - Fecha de inicio
 * @param {Date} fechaLimite - Fecha límite
 * @returns {Object}
 */
const obtenerEstadoDiasHabiles = (fechaInicio, fechaLimite) => {
  const hoy = new Date();
  const diasHabilesLimite = parseInt(process.env.DIAS_HABILES_LIMITE || 10);
  
  const diasTranscurridos = calcularDiasHabilesTranscurridos(fechaInicio, hoy);
  const diasRestantes = calcularDiasHabilesRestantes(hoy, fechaLimite);
  const diasTotales = calcularDiasHabilesTranscurridos(fechaInicio, fechaLimite);
  
  const porcentajeTranscurrido = Math.round((diasTranscurridos / diasHabilesLimite) * 100);
  const estaVencido = moment(hoy).isAfter(fechaLimite, 'day');
  const estaPorVencer = diasRestantes <= 2 && diasRestantes > 0;

  return {
    fechaInicio,
    fechaLimite,
    diasHabilesLimite,
    diasTranscurridos,
    diasRestantes,
    diasTotales,
    porcentajeTranscurrido,
    estaVencido,
    estaPorVencer,
    mensaje: obtenerMensajeEstado(diasRestantes, estaVencido, estaPorVencer)
  };
};

/**
 * Obtiene un mensaje descriptivo del estado
 * @param {number} diasRestantes - Días hábiles restantes
 * @param {boolean} estaVencido - Si está vencido
 * @param {boolean} estaPorVencer - Si está por vencer
 * @returns {string}
 */
const obtenerMensajeEstado = (diasRestantes, estaVencido, estaPorVencer) => {
  if (estaVencido) {
    return '⚠️ VENCIDO - Requiere re-planificación o waiver ejecutivo';
  }
  if (estaPorVencer) {
    return '🔴 URGENTE - Por vencer en menos de 2 días hábiles';
  }
  if (diasRestantes <= 3) {
    return '🟡 ATENCIÓN - Quedan pocos días hábiles';
  }
  return '🟢 EN PLAZO - Dentro del tiempo establecido';
};

module.exports = {
  esDiaFestivo,
  esFinDeSemana,
  esDiaHabil,
  agregarDiasHabiles,
  calcularDiasHabilesTranscurridos,
  calcularDiasHabilesRestantes,
  obtenerEstadoDiasHabiles,
  diasFestivos,
};

