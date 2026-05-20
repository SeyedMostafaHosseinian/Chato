import { IsString, Length } from 'class-validator';

export class SendMessageDto {
  @Length(300)
  @IsString()
  content: string;

  @IsString()
  roomId: string;

  @IsString()
  idFromClient: string;
}
