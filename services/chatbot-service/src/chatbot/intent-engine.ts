export enum Intent {
  SALUDO = 'saludo',
  AGENDAR_CITA = 'agendar_cita',
  CONSULTAR_HORARIOS = 'consultar_horarios',
  CANCELAR_CITA = 'cancelar_cita',
  PREGUNTA_FRECUENTE = 'pregunta_frecuente',
  DESPEDIDA = 'despedida',
  DESCONOCIDO = 'desconocido',
}

interface PatronIntent {
  intent: Intent;
  palabrasClave: string[];
}

// Motor simple de intenciones basado en coincidencia de palabras clave.
// No usa NLP/LLM: es 100% determinista y facil de auditar/extender,
// adecuado para un chatbot de atencion basica al paciente.
const PATRONES: PatronIntent[] = [
  {
    intent: Intent.SALUDO,
    palabrasClave: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'hey'],
  },
  {
    intent: Intent.AGENDAR_CITA,
    palabrasClave: ['agendar', 'reservar', 'sacar cita', 'quiero una cita', 'programar cita'],
  },
  {
    intent: Intent.CONSULTAR_HORARIOS,
    palabrasClave: ['horario', 'disponibilidad', 'horas disponibles', 'cuando atienden'],
  },
  {
    intent: Intent.CANCELAR_CITA,
    palabrasClave: ['cancelar', 'anular cita', 'ya no puedo ir'],
  },
  {
    intent: Intent.PREGUNTA_FRECUENTE,
    palabrasClave: [
      'precio',
      'costo',
      'cuanto cuesta',
      'direccion',
      'donde quedan',
      'ubicacion',
      'seguro',
      'metodos de pago',
    ],
  },
  {
    intent: Intent.DESPEDIDA,
    palabrasClave: ['gracias', 'adios', 'chau', 'hasta luego', 'bye'],
  },
];

export function detectarIntent(mensaje: string): Intent {
  const textoNormalizado = mensaje
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // quita tildes

  for (const patron of PATRONES) {
    if (patron.palabrasClave.some((palabra) => textoNormalizado.includes(palabra))) {
      return patron.intent;
    }
  }
  return Intent.DESCONOCIDO;
}
