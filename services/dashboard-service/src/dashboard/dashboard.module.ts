import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { AuthSharedModule } from '../auth/auth-shared.module';

@Module({
  imports: [HttpModule, AuthSharedModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
