export class WsResponseDto<T> {
  success: boolean;
  status: number;
  message?: string;
  data?: T;
}
