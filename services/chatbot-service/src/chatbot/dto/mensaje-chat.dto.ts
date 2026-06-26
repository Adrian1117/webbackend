import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class MensajeChatDto {
  @ApiProperty({ example: 'Hola, quiero agendar una cita' })
  @IsString()
  @MinLength(1)
  mensaje: string;
}
