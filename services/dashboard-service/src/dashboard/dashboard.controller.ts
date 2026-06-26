import { Controller, Get, UseGuards, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { Roles, RolesGuard } from '../auth/roles.guard';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('resumen')
  @Roles('admin', 'recepcionista', 'doctor')
  @ApiOperation({
    summary:
      'Obtener resumen estadistico (pacientes, citas, notificaciones) agregando datos de varios microservicios',
  })
  resumen(@Headers('authorization') authHeader: string) {
    const token = authHeader?.replace('Bearer ', '') || '';
    return this.dashboardService.obtenerResumen(token);
  }
}
