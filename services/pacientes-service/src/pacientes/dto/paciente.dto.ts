import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsDateString,
  Length,
} from 'class-validator';
import { PartialType } from '@nestjs/swagger';

export class CreatePacienteDto {
  @ApiProperty({ example: 'Maria' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 'Lopez' })
  @IsString()
  apellido: string;

  @ApiProperty({ example: '12345678' })
  @IsString()
  @Length(6, 12)
  dni: string;

  @ApiProperty({ example: '1995-03-21' })
  @IsDateString()
  fechaNacimiento: string;

  @ApiProperty({ example: '+51987654321', required: false })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({ example: 'maria.lopez@correo.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Av. Siempre Viva 123', required: false })
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiProperty({ example: 'Juan Lopez - +51987000000', required: false })
  @IsOptional()
  @IsString()
  contactoEmergencia?: string;

  @ApiProperty({ example: 'Penicilina', required: false })
  @IsOptional()
  @IsString()
  alergias?: string;
}

export class UpdatePacienteDto extends PartialType(CreatePacienteDto) {}
