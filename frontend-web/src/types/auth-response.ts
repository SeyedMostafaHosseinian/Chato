import type { RoomInterface } from "./room.interface";
import type { UserDataInterface } from "./user-data.interface";

export interface AuthResponse {
  success: boolean;
  data: {
    rooms: RoomInterface[];
    user: UserDataInterface;
    auth: { token: string };
  };
}
