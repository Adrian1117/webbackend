import { Controller, Post, Body, UseGuards, Req, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { MensajeChatDto } from './dto/mensaje-chat.dto';

@ApiTags('chatbot')
@ApiBearerAuth()
@Controller('chatbot')
@UseGuards(AuthGuard('jwt'))
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('mensaje')
  @ApiOperation({
    summary:
      'Enviar un mensaje al chatbot. El bot mantiene una sesion conversacional por usuario ' +
      'para flujos como agendar una cita.',
  })
  procesarMensaje(
    @Body() dto: MensajeChatDto,
    @Req() req,
    @Headers('authorization') authHeader: string,
  ) {
    const token = authHeader?.replace('Bearer ', '') || '';
    return this.chatbotService.procesarMensaje(dto.mensaje, req.user, token);
  }
}
