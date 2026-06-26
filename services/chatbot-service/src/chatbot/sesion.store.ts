// Estado conversacional en memoria. Para un proyecto academico esto es suficiente;
// en produccion se recomendaria Redis para sostener el estado entre reinicios del servicio
// y entre múltiples instancias.

export enum PasoAgendamiento {
  NINGUNO = 'ninguno',
  ESPERANDO_TIPO_TRATAMIENTO = 'esperando_tipo_tratamiento',
  ESPERANDO_FECHA = 'esperando_fecha',
  ESPERANDO_CONFIRMACION = 'esperando_confirmacion',
}

export interface SesionChat {
  usuarioId: string;
  paso: PasoAgendamiento;
  datosTemporales: {
    tipoTratamiento?: string;
    fechaHora?: string;
    doctorId?: string;
  };
  actualizadoEn: Date;
}

export class SesionStore {
  private sesiones = new Map<string, SesionChat>();

  obtener(usuarioId: string): SesionChat {
    if (!this.sesiones.has(usuarioId)) {
      this.sesiones.set(usuarioId, {
        usuarioId,
        paso: PasoAgendamiento.NINGUNO,
        datosTemporales: {},
        actualizadoEn: new Date(),
      });
    }
    return this.sesiones.get(usuarioId);
  }

  actualizar(usuarioId: string, cambios: Partial<SesionChat>) {
    const sesion = this.obtener(usuarioId);
    Object.assign(sesion, cambios, { actualizadoEn: new Date() });
    this.sesiones.set(usuarioId, sesion);
    return sesion;
  }

  reiniciar(usuarioId: string) {
    this.sesiones.set(usuarioId, {
      usuarioId,
      paso: PasoAgendamiento.NINGUNO,
      datosTemporales: {},
      actualizadoEn: new Date(),
    });
  }
}
