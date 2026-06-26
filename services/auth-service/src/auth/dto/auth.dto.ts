import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
  IsDateString,
  Length,
} from 'class-validator';
import { UserRole } from '../../users/user.entity';

export class RegisterDto {
  @ApiProperty({ example: 'paciente@correo.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Clave12345' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Maria' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 'Lopez' })
  @IsString()
  apellido: string;

  @ApiProperty({ enum: UserRole, default: UserRole.PACIENTE, required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    required: false,
    description:
      'ID de un paciente ya existente (uso administrativo, ej. vincular cuenta a un paciente registrado por recepcion)',
  })
  @IsOptional()
  @IsString()
  pacienteId?: string;

  // Campos opcionales para auto-registro: si el rol es "paciente" y no se
  // proporciona pacienteId, estos datos se usan para crear el paciente
  // automaticamente en pacientes-service durante el registro.
  @ApiProperty({ required: false, example: '12345678' })
  @IsOptional()
  @IsString()
  @Length(6, 12)
  dni?: string;

  @ApiProperty({ required: false, example: '1995-03-21' })
  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string;

  @ApiProperty({ required: false, example: '+51987654321' })
  @IsOptional()
  @IsString()
  telefono?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'paciente@correo.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Clave12345' })
  @IsString()
  password: string;
}