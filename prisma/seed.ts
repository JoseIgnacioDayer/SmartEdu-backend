import { PrismaClient, codigo_ayuda, tipo_modulo } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Planes de Cuenta (Modelo Freemium)
  const planes = [
    { nombre_plan: 'Gratuito', limite_documentos_mensual: 5, precio: 0.0 },
    { nombre_plan: 'Pro', limite_documentos_mensual: 30, precio: 9.99 },
    { nombre_plan: 'Pro+', limite_documentos_mensual: 9999, precio: 19.99 },
  ];

  for (const plan of planes) {
    await prisma.plan_cuenta.upsert({
      where: { nombre_plan: plan.nombre_plan },
      update: {},
      create: plan,
    });
  }

  // 2. Plantillas de Ayuda para Trivia
  const ayudas = [
    {
      codigo: codigo_ayuda.CINCUENTA_CINCUENTA,
      nombre: '50 / 50',
      descripcion: 'Elimina dos opciones incorrectas de la pregunta actual.',
      costo: 100,
    },
    {
      codigo: codigo_ayuda.TIEMPO_EXTRA,
      nombre: 'Tiempo Extra',
      descripcion: 'Suma 15 segundos adicionales al reloj de respuesta.',
      costo: 80,
    },
    {
      codigo: codigo_ayuda.OTRO_INTENTO,
      nombre: 'Otro Intento',
      descripcion: 'Permite volver a responder si fallás en el primer intento.',
      costo: 150,
    },
  ];

  for (const ayuda of ayudas) {
    await prisma.plantilla_ayuda.upsert({
      where: { codigo: ayuda.codigo },
      update: {},
      create: ayuda,
    });
  }

  // 3. Plantillas de Micro-Objetivos Diarios
  const objetivos = [
    {
      codigo: 'RESUMEN_DIARIO',
      plantilla_texto: 'Completá {meta} sesión de estudio en el Resumidor',
      meta: 1,
      xp: 50,
      modulo: tipo_modulo.RESUMIDOR,
    },
    {
      codigo: 'NODO_ROADMAP',
      plantilla_texto: 'Aprobá {meta} nodo en cualquiera de tus Roadmaps',
      meta: 1,
      xp: 100,
      modulo: tipo_modulo.ROADMAP,
    },
    {
      codigo: 'GANAR_TRIVIA',
      plantilla_texto: 'Ganá {meta} partida de Trivia competitiva',
      meta: 1,
      xp: 120,
      modulo: tipo_modulo.GENERAL,
    },
  ];

  for (const obj of objetivos) {
    await prisma.plantilla_objetivo.upsert({
      where: { codigo: obj.codigo },
      update: {},
      create: obj,
    });
  }

  console.log('Seed ejecutado correctamente.');

  // 4. Categorías Globales de Trivia
  const categorias = [
    { nombre: 'Matemática', descripcion: 'Álgebra, análisis, lógica y estadística' },
    { nombre: 'Programación', descripcion: 'Algoritmos, estructuras de datos, bases de datos y desarrollo web' },
    { nombre: 'Física', descripcion: 'Mecánica, termodinámica, electromagnetismo y óptica' },
    { nombre: 'Química', descripcion: 'Química general, orgánica e inorgánica' },
    { nombre: 'Historia y Geografía', descripcion: 'Historia universal, argentina y geografía política' },
    { nombre: 'Ciencias Biológicas', descripcion: 'Biología celular, anatomía y ecología' },
    { nombre: 'Cultura General', descripcion: 'Arte, literatura, filosofía y actualidad' },
  ];

  for (const cat of categorias) {
    await prisma.categoria_trivia.upsert({
      where: { nombre: cat.nombre },
      update: {},
      create: cat,
    });
  }

}

main()
  .catch((e) => {
    console.error(e);
    throw e; //process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });