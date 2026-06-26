import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsDateString,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
} from 'class-validator';
import { TipoTratamiento, EstadoCita } from '../cita.entity';

export class CreateCitaDto {
  @ApiProperty({ description: 'UUID del paciente' })
  @IsString()
  pacienteId: string;

  @ApiProperty({ description: 'UUID del doctor (usuario con rol doctor)' })
  @IsString()
  doctorId: string;

  @ApiProperty({ required: false, example: 'Dr. Carlos Mendoza' })
  @IsOptional()
  @IsString()
  doctorNombre?: string;

  @ApiProperty({ example: '2026-07-01T15:30:00.000Z' })
  @IsDateString()
  fechaHora: string;

  @ApiProperty({ example: 30, required: false, default: 30 })
  @IsOptional()
  @IsInt()
  @Min(10)
  duracionMinutos?: number;

  @ApiProperty({ enum: TipoTratamiento, default: TipoTratamiento.CONSULTA_GENERAL })
  @IsEnum(TipoTratamiento)
  tipoTratamiento: TipoTratamiento;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notas?: string;
}

export class UpdateCitaDto extends PartialType(CreateCitaDto) {
  @ApiProperty({ enum: EstadoCita, required: false })
  @IsOptional()
  @IsEnum(EstadoCita)
  estado?: EstadoCita;
}
