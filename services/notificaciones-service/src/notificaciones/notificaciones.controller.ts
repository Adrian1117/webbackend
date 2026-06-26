import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificacionesService } from './notificaciones.service';
import { Roles, RolesGuard } from '../auth/roles.guard';

@ApiTags('notificaciones')
@ApiBearerAuth()
@Controller('notificaciones')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class NotificacionesController {
  constructor(private readonly notificacionesService: NotificacionesService) {}

  @Get()
  @Roles('admin', 'recepcionista')
  @ApiOperation({ summary: 'Listar todas las notificaciones enviadas' })
  findAll() {
    return this.notificacionesService.findAll();
  }

  @Get('paciente/:pacienteId')
  @Roles('admin', 'recepcionista', 'paciente')
  @ApiOperation({ summary: 'Listar notificaciones de un paciente especifico' })
  findByPaciente(@Param('pacienteId') pacienteId: string) {
    return this.notificacionesService.findByPaciente(pacienteId);
  }
}
