import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateRegistroClinicoDto {
  @ApiProperty({ description: 'UUID del paciente' })
  @IsString()
  pacienteId: string;

  @ApiProperty({ description: 'UUID del doctor que realiza el registro' })
  @IsString()
  doctorId: string;

  @ApiProperty({ required: false, description: 'UUID de la cita relacionada' })
  @IsOptional()
  @IsString()
  citaId?: string;

  @ApiProperty({ example: '2026-06-25' })
  @IsDateString()
  fechaConsulta: string;

  @ApiProperty({ example: 'Caries en pieza 16, sensibilidad al frio' })
  @IsString()
  diagnostico: string;

  @ApiProperty({ example: 'Obturacion con resina compuesta' })
  @IsString()
  tratamientoRealizado: string;

  @ApiProperty({ required: false, example: 'Paciente tolero bien el procedimiento' })
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiProperty({ required: false, example: 'Ibuprofeno 400mg cada 8 horas por 3 dias' })
  @IsOptional()
  @IsString()
  medicamentosPrescritos?: string;
}

export class UpdateRegistroClinicoDto extends PartialType(
  CreateRegistroClinicoDto,
) {}
