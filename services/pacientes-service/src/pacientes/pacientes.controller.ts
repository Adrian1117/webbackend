import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Headers,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PacientesService } from './pacientes.service';
import { CreatePacienteDto, UpdatePacienteDto } from './dto/paciente.dto';
import { Roles, RolesGuard } from '../auth/roles.guard';

@ApiTags('pacientes')
@ApiBearerAuth()
@Controller('pacientes')
export class PacientesController {
  constructor(private readonly pacientesService: PacientesService) {}

  @Post('interno')
  @ApiOperation({
    summary:
      'Crear paciente desde otro microservicio (uso interno, requiere x-internal-key, no JWT). ' +
      'Usado por auth-service durante el auto-registro de una cuenta con rol paciente.',
  })
  async createInterno(
    @Body() dto: CreatePacienteDto,
    @Headers('x-internal-key') key: string,
  ) {
    if (key !== (process.env.INTERNAL_API_KEY || 'internal_key_2026')) {
      throw new ForbiddenException('Acceso restringido a servicios internos');
    }
    return this.pacientesService.create(dto);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin', 'recepcionista')
  @ApiOperation({ summary: 'Registrar un nuevo paciente' })
  create(@Body() dto: CreatePacienteDto) {
    return this.pacientesService.create(dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin', 'recepcionista', 'doctor')
  @ApiOperation({ summary: 'Listar todos los pacientes activos' })
  findAll() {
    return this.pacientesService.findAll();
  }

  @Get(':id/existe')
  @ApiOperation({
    summary: 'Verificar existencia de un paciente (uso interno entre servicios, requiere x-internal-key, no JWT)',
  })
  async existe(@Param('id') id: string, @Headers('x-internal-key') key: string) {
    if (key !== (process.env.INTERNAL_API_KEY || 'internal_key_2026')) {
      throw new ForbiddenException('Acceso restringido a servicios internos');
    }
    const existe = await this.pacientesService.existeYActivo(id);
    return { existe };
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin', 'recepcionista', 'doctor', 'paciente')
  @ApiOperation({ summary: 'Obtener un paciente por ID' })
  @ApiParam({ name: 'id', description: 'UUID del paciente' })
  findOne(@Param('id') id: string) {
    return this.pacientesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin', 'recepcionista')
  @ApiOperation({ summary: 'Actualizar datos de un paciente' })
  update(@Param('id') id: string, @Body() dto: UpdatePacienteDto) {
    return this.pacientesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Desactivar (soft delete) un paciente' })
  remove(@Param('id') id: string) {
    return this.pacientesService.remove(id);
  }
}