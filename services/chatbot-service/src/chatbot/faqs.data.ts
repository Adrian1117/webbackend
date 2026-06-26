export const FAQS: { palabrasClave: string[]; respuesta: string }[] = [
  {
    palabrasClave: ['precio', 'costo', 'cuanto cuesta'],
    respuesta:
      'Los precios varian segun el tratamiento. Una consulta general tiene un costo referencial ' +
      'de S/ 50, y tratamientos especializados se cotizan en la primera visita. ' +
      '¿Quiere que le ayude a agendar una consulta de evaluacion?',
  },
  {
    palabrasClave: ['direccion', 'donde quedan', 'ubicacion'],
    respuesta:
      'Nuestro centro odontologico esta ubicado en Av. Principal 123. ' +
      'Atendemos de lunes a sabado de 9:00 am a 7:00 pm.',
  },
  {
    palabrasClave: ['seguro', 'metodos de pago'],
    respuesta:
      'Aceptamos pago en efectivo, tarjeta de debito/credito, y trabajamos con algunos seguros ' +
      'particulares. Le recomendamos confirmar la cobertura de su seguro al momento de agendar.',
  },
];

export function buscarRespuestaFaq(mensajeNormalizado: string): string | null {
  for (const faq of FAQS) {
    if (faq.palabrasClave.some((p) => mensajeNormalizado.includes(p))) {
      return faq.respuesta;
    }
  }
  return null;
}
