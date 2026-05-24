import { IsString } from 'class-validator';

export class AddSeenDto {
  @IsString()
  userName: string;

  @IsString()
  roomId: string;

  @IsString()
  messageId: string;
}
