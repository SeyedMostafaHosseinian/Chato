import type { MessageInterface } from "./message.interface";
import type { UserDataInterface } from "./user-data.interface";

export interface RoomInterface {
  id: string;
  name: string;
  messages: MessageInterface[];
  type: "pv" | "group";
  users: UserDataInterface[];
}
