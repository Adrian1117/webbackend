import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Cita, EstadoCita } from './cita.entity';
import { CreateCitaDto, UpdateCitaDto } from './dto/cita.dto';
import { PacientesClientService } from '../clients/pacientes-client.service';
import { EventsPublisherService } from '../events/events-publisher.service';

@Injectable()
export class CitasService {
  constructor(
    @InjectRepository(Cita)
    private citasRepository: Repository<Cita>,
    private pacientesClient: PacientesClientService,
    private eventsPublisher: EventsPublisherService,
  ) {}

  async create(dto: CreateCitaDto) {
    // 1. Validar que el paciente existe (llamada sincrona a pacientes-service)
    await this.pacientesClient.verificarPacienteExiste(dto.pacienteId);

    // 2. Validar disponibilidad del doctor (evitar doble booking)
    const duracion = dto.duracionMinutos || 30;
    const inicio = new Date(dto.fechaHora);
    const fin = new Date(inicio.getTime() + duracion * 60000);

    const citasDelDoctor = await this.citasRepository.find({
      where: {
        doctorId: dto.doctorId,
        estado: EstadoCita.PROGRAMADA,
      },
    });

    const hayConflicto = citasDelDoctor.some((citaExistente) => {
      const inicioExistente = new Date(citaExistente.fechaHora);
      const finExistente = new Date(
        inicioExistente.getTime() + citaExistente.duracionMinutos * 60000,
      );
      return inicio < finExistente && fin > inicioExistente;
    });

    if (hayConflicto) {
      throw new ConflictException(
        'El doctor ya tiene una cita programada en ese horario',
      );
    }

    // 3. Crear la cita
    const cita = this.citasRepository.create({
      ...dto,
      duracionMinutos: duracion,
      fechaHora: inicio,
    });
    const citaGuardada = await this.citasRepository.save(cita);

    // 4. Publicar evento asincrono para que notificaciones-service envie recordatorio
    await this.eventsPublisher.publicarEvento('cita.creada', {
      citaId: citaGuardada.id,
      pacienteId: citaGuardada.pacienteId,
      doctorNombre: citaGuardada.doctorNombre,
      fechaHora: citaGuardada.fechaHora,
      tipoTratamiento: citaGuardada.tipoTratamiento,
    });

    return citaGuardada;
  }

  findAll() {
    return this.citasRepository.find({ order: { fechaHora: 'ASC' } });
  }

  async findOne(id: string) {
    const cita = await this.citasRepository.findOne({ where: { id } });
    if (!cita) throw new NotFoundException('Cita no encontrada');
    return cita;
  }

  findByPaciente(pacienteId: string) {
    return this.citasRepository.find({
      where: { pacienteId },
      order: { fechaHora: 'DESC' },
    });
  }

  findByDoctor(doctorId: string) {
    return this.citasRepository.find({
      where: { doctorId },
      order: { fechaHora: 'ASC' },
    });
  }

  async update(id: string, dto: UpdateCitaDto) {
    const cita = await this.findOne(id);
    const estadoAnterior = cita.estado;
    Object.assign(cita, dto);
    const actualizada = await this.citasRepository.save(cita);

    if (dto.estado === EstadoCita.CANCELADA && estadoAnterior !== EstadoCita.CANCELADA) {
      await this.eventsPublisher.publicarEvento('cita.cancelada', {
        citaId: actualizada.id,
        pacienteId: actualizada.pacienteId,
      });
    }

    return actualizada;
  }

  async remove(id: string) {
    const cita = await this.findOne(id);
    await this.citasRepository.remove(cita);
    return { message: 'Cita eliminada correctamente' };
  }

  // Disponibilidad simple: devuelve horarios ocupados de un doctor en una fecha
  async disponibilidad(doctorId: string, fecha: string) {
    const inicioDia = new Date(`${fecha}T00:00:00.000Z`);
    const finDia = new Date(`${fecha}T23:59:59.999Z`);

    const citas = await this.citasRepository.find({
      where: {
        doctorId,
        fechaHora: Between(inicioDia, finDia),
        estado: EstadoCita.PROGRAMADA,
      },
      order: { fechaHora: 'ASC' },
    });

    return citas.map((c) => ({
      inicio: c.fechaHora,
      fin: new Date(new Date(c.fechaHora).getTime() + c.duracionMinutos * 60000),
    }));
  }
}
