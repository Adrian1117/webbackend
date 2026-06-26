import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paciente } from './paciente.entity';
import { CreatePacienteDto, UpdatePacienteDto } from './dto/paciente.dto';

@Injectable()
export class PacientesService {
  constructor(
    @InjectRepository(Paciente)
    private pacientesRepository: Repository<Paciente>,
  ) {}

  async create(dto: CreatePacienteDto) {
    const existente = await this.pacientesRepository.findOne({
      where: [{ dni: dto.dni }, { email: dto.email }],
    });
    if (existente) {
      throw new ConflictException('Ya existe un paciente con ese DNI o email');
    }
    const paciente = this.pacientesRepository.create(dto);
    return this.pacientesRepository.save(paciente);
  }

  findAll() {
    return this.pacientesRepository.find({ where: { activo: true } });
  }

  async findOne(id: string) {
    const paciente = await this.pacientesRepository.findOne({
      where: { id },
    });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return paciente;
  }

  async update(id: string, dto: UpdatePacienteDto) {
    const paciente = await this.findOne(id);
    Object.assign(paciente, dto);
    return this.pacientesRepository.save(paciente);
  }

  async remove(id: string) {
    const paciente = await this.findOne(id);
    paciente.activo = false;
    await this.pacientesRepository.save(paciente);
    return { message: 'Paciente desactivado correctamente' };
  }

  // Usado internamente por otros servicios (citas, historial, dashboard)
  async existeYActivo(id: string): Promise<boolean> {
    const paciente = await this.pacientesRepository.findOne({
      where: { id, activo: true },
    });
    return !!paciente;
  }
}
