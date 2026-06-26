import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ChatbotService } from './chatbot.service';
import { ChatbotController } from './chatbot.controller';
import { CitasClientService } from './citas-client.service';
import { AuthSharedModule } from '../auth/auth-shared.module';

@Module({
  imports: [HttpModule, AuthSharedModule],
  controllers: [ChatbotController],
  providers: [ChatbotService, CitasClientService],
})
export class ChatbotModule {}
