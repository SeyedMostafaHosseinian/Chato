import { IsString, Length } from 'class-validator';

export class newChatDto {
  @Length(300)
  @IsString()
  content: string;

  @IsString()
  contactName: string;
  @IsString()
  idFromClient: string;
}
