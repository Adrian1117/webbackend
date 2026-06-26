import { Injectable } from '@nestjs/common';
import { detectarIntent, Intent } from './intent-engine';
import { buscarRespuestaFaq } from './faqs.data';
import { SesionStore, PasoAgendamiento } from './sesion.store';
import { CitasClientService } from './citas-client.service';

interface UsuarioActual {
  userId: string;
  role: string;
  pacienteId?: string;
}

const TIPOS_VALIDOS = [
  'consulta_general',
  'limpieza',
  'ortodoncia',
  'endodoncia',
  'extraccion',
  'blanqueamiento',
];

const DOCTOR_DEFECTO_ID =
  process.env.DOCTOR_DEFECTO_ID || '00000000-0000-0000-0000-000000000001';

@Injectable()
export class ChatbotService {
  private sesionStore = new SesionStore();

  constructor(private citasClient: CitasClientService) {}

  async procesarMensaje(
    mensajeOriginal: string,
    usuario: UsuarioActual,
    token: string,
  ): Promise<{ respuesta: string }> {
    const sesion = this.sesionStore.obtener(usuario.userId);
    const mensajeNormalizado = mensajeOriginal
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    // Si hay un flujo de agendamiento en curso, lo priorizamos
    if (sesion.paso !== PasoAgendamiento.NINGUNO) {
      return this.continuarFlujoAgendamiento(
        mensajeOriginal,
        mensajeNormalizado,
        sesion,
        usuario,
        token,
      );
    }

    const intent = detectarIntent(mensajeOriginal);

    switch (intent) {
      case Intent.SALUDO:
        return {
          respuesta:
            'Hola, bienvenido al centro odontologico. Puedo ayudarle a agendar una cita, ' +
            'consultar horarios, o responder preguntas frecuentes. ¿En que le puedo ayudar?',
        };

      case Intent.AGENDAR_CITA:
        this.sesionStore.actualizar(usuario.userId, {
          paso: PasoAgendamiento.ESPERANDO_TIPO_TRATAMIENTO,
        });
        return {
          respuesta:
            'Claro, le ayudo a agendar una cita. ¿Que tipo de tratamiento necesita? ' +
            `Opciones: ${TIPOS_VALIDOS.join(', ')}.`,
        };

      case Intent.CONSULTAR_HORARIOS:
        return {
          respuesta:
            'Atendemos de lunes a sabado de 9:00 am a 7:00 pm. Para ver disponibilidad de un ' +
            'doctor especifico, puede consultarlo directamente en el sistema o decirme "agendar cita".',
        };

      case Intent.CANCELAR_CITA:
        return {
          respuesta:
            'Para cancelar una cita, por favor ingrese a la seccion "Mis citas" en el sistema y ' +
            'seleccione la opcion de cancelar, o comuniquese con recepcion.',
        };

      case Intent.PREGUNTA_FRECUENTE: {
        const respuestaFaq = buscarRespuestaFaq(mensajeNormalizado);
        return {
          respuesta:
            respuestaFaq ||
            'No tengo informacion especifica sobre eso, pero con gusto un miembro de nuestro ' +
              'equipo puede ayudarle si llama a recepcion.',
        };
      }

      case Intent.DESPEDIDA:
        return {
          respuesta: 'Gracias por contactarnos. Que tenga un buen dia.',
        };

      default:
        return {
          respuesta:
            'Disculpe, no entendi su mensaje. Puedo ayudarle a agendar una cita, consultar ' +
            'horarios, o responder preguntas frecuentes sobre precios y ubicacion.',
        };
    }
  }

  private async continuarFlujoAgendamiento(
    mensajeOriginal: string,
    mensajeNormalizado: string,
    sesion: ReturnType<SesionStore['obtener']>,
    usuario: UsuarioActual,
    token: string,
  ): Promise<{ respuesta: string }> {
    if (mensajeNormalizado.includes('cancelar')) {
      this.sesionStore.reiniciar(usuario.userId);
      return { respuesta: 'Agendamiento cancelado. ¿En que mas le puedo ayudar?' };
    }

    switch (sesion.paso) {
      case PasoAgendamiento.ESPERANDO_TIPO_TRATAMIENTO: {
        const tipo = TIPOS_VALIDOS.find((t) =>
          mensajeNormalizado.includes(t.replace('_', ' ')),
        );
        if (!tipo) {
          return {
            respuesta: `No reconoci ese tratamiento. Opciones validas: ${TIPOS_VALIDOS.join(', ')}.`,
          };
        }
        this.sesionStore.actualizar(usuario.userId, {
          paso: PasoAgendamiento.ESPERANDO_FECHA,
          datosTemporales: { ...sesion.datosTemporales, tipoTratamiento: tipo },
        });
        return {
          respuesta:
            'Perfecto. ¿Para que fecha y hora desea la cita? ' +
            'Use el formato AAAA-MM-DD HH:MM (ejemplo: 2026-07-05 15:30).',
        };
      }

      case PasoAgendamiento.ESPERANDO_FECHA: {
        const fechaValida = this.parsearFecha(mensajeOriginal);
        if (!fechaValida) {
          return {
            respuesta:
              'No pude reconocer esa fecha. Por favor use el formato AAAA-MM-DD HH:MM ' +
              '(ejemplo: 2026-07-05 15:30).',
          };
        }
        this.sesionStore.actualizar(usuario.userId, {
          paso: PasoAgendamiento.ESPERANDO_CONFIRMACION,
          datosTemporales: {
            ...sesion.datosTemporales,
            fechaHora: fechaValida,
          },
        });
        return {
          respuesta:
            `Confirmo: cita de ${sesion.datosTemporales.tipoTratamiento} el ` +
            `${fechaValida}. ¿Confirma el agendamiento? (si/no)`,
        };
      }

      case PasoAgendamiento.ESPERANDO_CONFIRMACION: {
        if (mensajeNormalizado.includes('si')) {
          if (!usuario.pacienteId) {
            this.sesionStore.reiniciar(usuario.userId);
            return {
              respuesta:
                'Su usuario no tiene un perfil de paciente asociado. Por favor contacte a recepcion ' +
                'para completar su registro antes de agendar.',
            };
          }

          const resultado = await this.citasClient.crearCita(token, {
            pacienteId: usuario.pacienteId,
            doctorId: DOCTOR_DEFECTO_ID,
            fechaHora: new Date(sesion.datosTemporales.fechaHora).toISOString(),
            tipoTratamiento: sesion.datosTemporales.tipoTratamiento,
          });

          this.sesionStore.reiniciar(usuario.userId);

          if (resultado.exito) {
            return {
              respuesta:
                'Su cita ha sido agendada correctamente. Recibira una notificacion con los detalles.',
            };
          }
          return {
            respuesta: `No se pudo agendar la cita: ${resultado.mensaje}`,
          };
        }

        this.sesionStore.reiniciar(usuario.userId);
        return { respuesta: 'De acuerdo, no se agendo la cita. ¿En que mas le ayudo?' };
      }

      default:
        this.sesionStore.reiniciar(usuario.userId);
        return { respuesta: '¿En que le puedo ayudar?' };
    }
  }

  private parsearFecha(texto: string): string | null {
    const match = texto.match(
      /(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/,
    );
    if (!match) return null;
    const [, anio, mes, dia, hora, min] = match;
    const fecha = new Date(
      Number(anio),
      Number(mes) - 1,
      Number(dia),
      Number(hora),
      Number(min),
    );
    if (isNaN(fecha.getTime())) return null;
    return `${anio}-${mes}-${dia} ${hora}:${min}`;
  }
}
