require('dotenv').config();
const mongoose = require('mongoose');
const Cliente = require('../backend/models/Cliente');
const Proforma = require('../backend/models/Proforma');

// Datos de clientes basados en el formulario real
const clientesData = [
  {
    nombre: 'PRINSAITALIA SRL',
    empresa: 'PRINSAITALIA SRL',
    email: 'contacto@prinsaitalia.com',
    telefono: '+39 02 1234567',
    activo: true,
  },
  {
    nombre: 'DISTRIBUIDORA EUROPEA SA',
    empresa: 'DISTRIBUIDORA EUROPEA SA',
    email: 'ventas@disteuropea.com',
    telefono: '+34 91 123 4567',
    activo: true,
  },
  {
    nombre: 'IMPORTADORA ANDINA LTDA',
    empresa: 'IMPORTADORA ANDINA LTDA',
    email: 'compras@importandina.com',
    telefono: '+593 2 234 5678',
    activo: true,
  },
  {
    nombre: 'COMERCIAL DEL PACIFICO CIA',
    empresa: 'COMERCIAL DEL PACIFICO CIA',
    email: 'info@compacifico.com.ec',
    telefono: '+593 4 345 6789',
    activo: true,
  },
  {
    nombre: 'PRODUCTOS INDUSTRIALES SA',
    empresa: 'PRODUCTOS INDUSTRIALES SA',
    email: 'pedidos@prodindustriales.com',
    telefono: '+593 2 456 7890',
    activo: true,
  },
];

// Productos basados en el formulario
const productosBase = [
  {
    nombre: 'FR FLETE YF AO 260G ONDINA EJLT*12',
    categoria: 'Frascos',
    unidad: 'CJ',
    pesoNeto: '260gr',
  },
  {
    nombre: 'ETIQUETAS ADHESIVAS PREMIUM 10X15CM',
    categoria: 'Etiquetas',
    unidad: 'PLIEGOS',
    pesoNeto: '80gr',
  },
  {
    nombre: 'CAJAS CORRUGADAS EXPORTACION 40X30X25',
    categoria: 'Empaques',
    unidad: 'UNIDADES',
    pesoNeto: '450gr',
  },
  {
    nombre: 'ENVASES PLASTICOS PET 500ML TRANSPARENTE',
    categoria: 'Envases',
    unidad: 'CJ',
    pesoNeto: '35gr',
  },
  {
    nombre: 'TAPAS ROSCA ALUMINIO PILFER PROOF 38MM',
    categoria: 'Tapas',
    unidad: 'MILLARES',
    pesoNeto: '15gr',
  },
  {
    nombre: 'SEPARADORES CARTON ONDULADO B FLUTE',
    categoria: 'Separadores',
    unidad: 'PLIEGOS',
    pesoNeto: '120gr',
  },
  {
    nombre: 'FILM STRETCH MANUAL 500MM X 300M',
    categoria: 'Material Empaque',
    unidad: 'ROLLOS',
    pesoNeto: '2.5kg',
  },
  {
    nombre: 'BANDEJA TERMOFORMADA PS ALTA 18X13X5',
    categoria: 'Bandejas',
    unidad: 'CJ',
    pesoNeto: '45gr',
  },
];

// Generar proformas de prueba
function generarProformas(clientes) {
  const proformas = [];
  const estados = ['pendiente', 'enviada', 'aprobada', 'rechazada', 'vencida'];
  
  clientes.forEach((cliente, clienteIdx) => {
    // Generar 2-4 proformas por cliente
    const numProformas = 2 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < numProformas; i++) {
      const numItems = 1 + Math.floor(Math.random() * 4); // 1-4 items por proforma
      const items = [];
      
      // Generar items aleatorios
      for (let j = 0; j < numItems; j++) {
        const producto = productosBase[Math.floor(Math.random() * productosBase.length)];
        const cantidad = [500, 1000, 2000, 3744, 5000, 10000][Math.floor(Math.random() * 6)];
        const precioUnitario = (0.15 + Math.random() * 2).toFixed(2);
        
        items.push({
          producto: producto.nombre,
          descripcion: `Material: ${producto.categoria} | Peso: ${producto.pesoNeto}`,
          cantidad: cantidad,
          unidad: producto.unidad,
          precioUnitario: parseFloat(precioUnitario),
          observaciones: `Empaque primario según especificación`,
        });
      }
      
      // Calcular fechas
      const fechaEmision = new Date();
      fechaEmision.setDate(fechaEmision.getDate() - Math.floor(Math.random() * 30)); // Últimos 30 días
      
      const diasValidez = [7, 10, 15, 20, 30][Math.floor(Math.random() * 5)];
      const fechaValidez = new Date(fechaEmision);
      fechaValidez.setDate(fechaValidez.getDate() + diasValidez);
      
      // Estado aleatorio pero ponderado
      let estado;
      const rand = Math.random();
      if (rand < 0.3) estado = 'pendiente';
      else if (rand < 0.5) estado = 'enviada';
      else if (rand < 0.7) estado = 'aprobada';
      else if (rand < 0.85) estado = 'rechazada';
      else estado = 'vencida';
      
      const proforma = {
        cliente: cliente._id,
        contacto: {
          nombre: cliente.nombre,
          email: cliente.email,
          telefono: cliente.telefono,
        },
        items: items,
        fechaEmision: fechaEmision,
        fechaValidez: fechaValidez,
        diasValidez: diasValidez,
        estado: estado,
        enviadaCliente: ['enviada', 'aprobada', 'rechazada'].includes(estado),
        fechaEnvioCliente: ['enviada', 'aprobada', 'rechazada'].includes(estado) ? 
          new Date(fechaEmision.getTime() + 24 * 60 * 60 * 1000) : null,
        trackingIniciado: estado === 'aprobada' && Math.random() > 0.5,
        condicionesPago: [
          '50% anticipo, 50% contraentrega',
          'Pago a 30 días fecha factura',
          'Pago anticipado 100%',
          'Pago contraentrega',
          '30% anticipo, 70% antes de embarque',
        ][Math.floor(Math.random() * 5)],
        tiempoEntrega: [
          '15 días después de aprobación de artes',
          '20-25 días hábiles',
          '30 días calendario',
          'A convenir según volumen',
          '10 días hábiles para stock',
        ][Math.floor(Math.random() * 5)],
        notas: [],
      };
      
      // Agregar aprobación/rechazo si corresponde
      if (estado === 'aprobada') {
        proforma.aprobacion = {
          aprobada: true,
          fecha: new Date(fechaEmision.getTime() + 2 * 24 * 60 * 60 * 1000),
          aprobadoPor: cliente.nombre,
          comentarios: 'Aprobado. Proceder con producción.',
        };
      } else if (estado === 'rechazada') {
        proforma.aprobacion = {
          aprobada: false,
          fecha: new Date(fechaEmision.getTime() + 3 * 24 * 60 * 60 * 1000),
          motivoRechazo: 'Precio fuera de presupuesto',
          comentarios: 'Solicito revisar precios unitarios.',
        };
      }
      
      proformas.push(proforma);
    }
  });
  
  return proformas;
}

async function seed() {
  try {
    console.log('🌱 Iniciando seed de proformas...\n');
    
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB\n');
    
    // Limpiar datos existentes
    console.log('🗑️  Limpiando datos existentes...');
    await Proforma.deleteMany({});
    await Cliente.deleteMany({});
    console.log('✅ Datos limpiados\n');
    
    // Crear clientes
    console.log('👥 Creando clientes...');
    const clientes = await Cliente.insertMany(clientesData);
    console.log(`✅ ${clientes.length} clientes creados\n`);
    
    // Generar y crear proformas
    console.log('📄 Generando proformas...');
    const proformasData = generarProformas(clientes);
    
    // Asignar números de proforma
    for (let i = 0; i < proformasData.length; i++) {
      proformasData[i].numeroProforma = `PRF-${String(i + 1).padStart(5, '0')}`;
    }
    
    const proformas = await Proforma.insertMany(proformasData);
    console.log(`✅ ${proformas.length} proformas creadas\n`);
    
    // Estadísticas
    const estadisticas = {
      pendientes: proformas.filter(p => p.estado === 'pendiente').length,
      enviadas: proformas.filter(p => p.estado === 'enviada').length,
      aprobadas: proformas.filter(p => p.estado === 'aprobada').length,
      rechazadas: proformas.filter(p => p.estado === 'rechazada').length,
      vencidas: proformas.filter(p => p.estado === 'vencida').length,
      sinTracking: proformas.filter(p => p.estado === 'aprobada' && !p.trackingIniciado).length,
    };
    
    console.log('📊 ESTADÍSTICAS:');
    console.log('─'.repeat(40));
    console.log(`   Pendientes:         ${estadisticas.pendientes}`);
    console.log(`   Enviadas:           ${estadisticas.enviadas}`);
    console.log(`   Aprobadas:          ${estadisticas.aprobadas}`);
    console.log(`   Rechazadas:         ${estadisticas.rechazadas}`);
    console.log(`   Vencidas:           ${estadisticas.vencidas}`);
    console.log(`   Sin Tracking:       ${estadisticas.sinTracking}`);
    console.log('─'.repeat(40));
    console.log(`   TOTAL:              ${proformas.length}\n`);
    
    console.log('✅ Seed completado exitosamente!\n');
    console.log('🚀 Ahora puedes:');
    console.log('   1. Iniciar el servidor: npm run dev');
    console.log('   2. Abrir http://localhost:3000');
    console.log('   3. Explorar las proformas creadas\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  }
}

// Ejecutar seed
seed();
