import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistroClinico } from './registro-clinico.entity';
import { AuditoriaAcceso, AccionAuditoria } from './auditoria.entity';
import {
  CreateRegistroClinicoDto,
  UpdateRegistroClinicoDto,
} from './dto/registro-clinico.dto';

interface UsuarioActual {
  userId: string;
  role: string;
  pacienteId?: string;
}

@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(RegistroClinico)
    private registrosRepository: Repository<RegistroClinico>,
    @InjectRepository(AuditoriaAcceso)
    private auditoriaRepository: Repository<AuditoriaAcceso>,
  ) {}

  private async registrarAuditoria(
    usuario: UsuarioActual,
    pacienteId: string,
    accion: AccionAuditoria,
    registroClinicoId?: string,
  ) {
    const registro = this.auditoriaRepository.create({
      usuarioId: usuario.userId,
      usuarioRole: usuario.role,
      pacienteId,
      registroClinicoId,
      accion,
    });
    await this.auditoriaRepository.save(registro);
  }

  // Regla de negocio: un paciente solo puede ver SU PROPIO historial.
  // Doctores, recepcionistas y admin pueden ver historiales de cualquier paciente
  // (en un sistema real, podria restringirse aun mas: solo el doctor tratante).
  private verificarAccesoPaciente(usuario: UsuarioActual, pacienteId: string) {
    if (usuario.role === 'paciente' && usuario.pacienteId !== pacienteId) {
      throw new ForbiddenException(
        'No tiene permiso para acceder al historial clinico de otro paciente',
      );
    }
  }

  async create(dto: CreateRegistroClinicoDto, usuario: UsuarioActual) {
    const registro = this.registrosRepository.create(dto);
    const guardado = await this.registrosRepository.save(registro);

    await this.registrarAuditoria(
      usuario,
      dto.pacienteId,
      AccionAuditoria.CREACION,
      guardado.id,
    );

    return guardado;
  }

  async findByPaciente(pacienteId: string, usuario: UsuarioActual) {
    this.verificarAccesoPaciente(usuario, pacienteId);

    const registros = await this.registrosRepository.find({
      where: { pacienteId },
      order: { fechaConsulta: 'DESC' },
    });

    await this.registrarAuditoria(usuario, pacienteId, AccionAuditoria.LECTURA);

    return registros;
  }

  async findOne(id: string, usuario: UsuarioActual) {
    const registro = await this.registrosRepository.findOne({
      where: { id },
    });
    if (!registro) {
      throw new NotFoundException('Registro clinico no encontrado');
    }

    this.verificarAccesoPaciente(usuario, registro.pacienteId);

    await this.registrarAuditoria(
      usuario,
      registro.pacienteId,
      AccionAuditoria.LECTURA,
      registro.id,
    );

    return registro;
  }

  async update(id: string, dto: UpdateRegistroClinicoDto, usuario: UsuarioActual) {
    const registro = await this.registrosRepository.findOne({ where: { id } });
    if (!registro) {
      throw new NotFoundException('Registro clinico no encontrado');
    }

    Object.assign(registro, dto);
    const actualizado = await this.registrosRepository.save(registro);

    await this.registrarAuditoria(
      usuario,
      registro.pacienteId,
      AccionAuditoria.ACTUALIZACION,
      registro.id,
    );

    return actualizado;
  }

  // Solo accesible por admin: ver el log de auditoria completo
  obtenerAuditoria(pacienteId?: string) {
    if (pacienteId) {
      return this.auditoriaRepository.find({
        where: { pacienteId },
        order: { fecha: 'DESC' },
      });
    }
    return this.auditoriaRepository.find({ order: { fecha: 'DESC' }, take: 200 });
  }
}
