import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CitasService } from './citas.service';
import { CreateCitaDto, UpdateCitaDto } from './dto/cita.dto';
import { Roles, RolesGuard } from '../auth/roles.guard';

@ApiTags('citas')
@ApiBearerAuth()
@Controller('citas')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Post()
  @Roles('admin', 'recepcionista', 'paciente')
  @ApiOperation({ summary: 'Agendar una nueva cita' })
  create(@Body() dto: CreateCitaDto) {
    return this.citasService.create(dto);
  }

  @Get()
  @Roles('admin', 'recepcionista', 'doctor')
  @ApiOperation({ summary: 'Listar todas las citas' })
  findAll() {
    return this.citasService.findAll();
  }

  @Get('disponibilidad')
  @Roles('admin', 'recepcionista', 'paciente', 'doctor')
  @ApiOperation({ summary: 'Consultar horarios ocupados de un doctor en una fecha' })
  @ApiQuery({ name: 'doctorId', example: 'uuid-del-doctor' })
  @ApiQuery({ name: 'fecha', example: '2026-07-01' })
  disponibilidad(@Query('doctorId') doctorId: string, @Query('fecha') fecha: string) {
    return this.citasService.disponibilidad(doctorId, fecha);
  }

  @Get('paciente/:pacienteId')
  @Roles('admin', 'recepcionista', 'doctor', 'paciente')
  @ApiOperation({ summary: 'Listar citas de un paciente especifico' })
  findByPaciente(@Param('pacienteId') pacienteId: string) {
    return this.citasService.findByPaciente(pacienteId);
  }

  @Get('doctor/:doctorId')
  @Roles('admin', 'recepcionista', 'doctor')
  @ApiOperation({ summary: 'Listar citas de un doctor especifico' })
  findByDoctor(@Param('doctorId') doctorId: string) {
    return this.citasService.findByDoctor(doctorId);
  }

  @Get(':id')
  @Roles('admin', 'recepcionista', 'doctor', 'paciente')
  @ApiOperation({ summary: 'Obtener una cita por ID' })
  findOne(@Param('id') id: string) {
    return this.citasService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  @ApiOperation({ summary: 'Actualizar una cita (reprogramar, cambiar estado, etc.)' })
  update(@Param('id') id: string, @Body() dto: UpdateCitaDto) {
    return this.citasService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar una cita' })
  remove(@Param('id') id: string) {
    return this.citasService.remove(id);
  }
}
