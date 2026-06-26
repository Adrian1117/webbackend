import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HistorialService } from './historial.service';
import {
  CreateRegistroClinicoDto,
  UpdateRegistroClinicoDto,
} from './dto/registro-clinico.dto';
import { Roles, RolesGuard } from '../auth/roles.guard';

@ApiTags('historial-clinico')
@ApiBearerAuth()
@Controller('historial')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class HistorialController {
  constructor(private readonly historialService: HistorialService) {}

  @Post()
  @Roles('admin', 'doctor')
  @ApiOperation({ summary: 'Crear un nuevo registro clinico (solo doctores)' })
  create(@Body() dto: CreateRegistroClinicoDto, @Req() req) {
    return this.historialService.create(dto, req.user);
  }

  @Get('paciente/:pacienteId')
  @Roles('admin', 'doctor', 'paciente')
  @ApiOperation({
    summary:
      'Listar historial clinico de un paciente (un paciente solo puede ver el suyo)',
  })
  findByPaciente(@Param('pacienteId') pacienteId: string, @Req() req) {
    return this.historialService.findByPaciente(pacienteId, req.user);
  }

  @Get('auditoria')
  @Roles('admin')
  @ApiOperation({
    summary: 'Consultar el log de auditoria de accesos (solo administradores)',
  })
  auditoria(@Query('pacienteId') pacienteId?: string) {
    return this.historialService.obtenerAuditoria(pacienteId);
  }

  @Get(':id')
  @Roles('admin', 'doctor', 'paciente')
  @ApiOperation({ summary: 'Obtener un registro clinico especifico' })
  findOne(@Param('id') id: string, @Req() req) {
    return this.historialService.findOne(id, req.user);
  }

  @Patch(':id')
  @Roles('admin', 'doctor')
  @ApiOperation({ summary: 'Actualizar un registro clinico (solo doctores)' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRegistroClinicoDto,
    @Req() req,
  ) {
    return this.historialService.update(id, dto, req.user);
  }
}
