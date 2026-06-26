import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/user.entity';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { PacientesClientService } from './pacientes-client.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private pacientesClient: PacientesClientService,
  ) {}

  async register(dto: RegisterDto) {
    const existente = await this.usersRepository.findOne({
      where: { email: dto.email },
    });
    if (existente) {
      throw new ConflictException('El correo ya esta registrado');
    }

    let pacienteId = dto.pacienteId;
    if (dto.role === UserRole.PACIENTE && !pacienteId) {
      if (!dto.dni || !dto.fechaNacimiento) {
        throw new BadRequestException(
          'Para registrarte como paciente, el DNI y la fecha de nacimiento son obligatorios.',
        );
      }
      pacienteId = await this.pacientesClient.crearPaciente({
        nombre: dto.nombre,
        apellido: dto.apellido,
        email: dto.email,
        dni: dto.dni,
        fechaNacimiento: dto.fechaNacimiento,
        telefono: dto.telefono,
      });
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.usersRepository.create({
      email: dto.email,
      password: hashedPassword,
      nombre: dto.nombre,
      apellido: dto.apellido,
      role: dto.role,
      pacienteId,
    });
    const savedUser = await this.usersRepository.save(user);

    return this.buildAuthResponse(savedUser);
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { email: dto.email },
    });
    if (!user || !user.activo) {
      throw new UnauthorizedException('Credenciales invalidas');
    }

    const passwordValida = await bcrypt.compare(dto.password, user.password);
    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales invalidas');
    }

    return this.buildAuthResponse(user);
  }

  async validateUserById(userId: string) {
    return this.usersRepository.findOne({ where: { id: userId } });
  }

  private buildAuthResponse(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      pacienteId: user.pacienteId,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        role: user.role,
        pacienteId: user.pacienteId,
      },
    };
  }
}