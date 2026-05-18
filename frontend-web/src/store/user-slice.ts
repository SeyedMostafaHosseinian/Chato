import type { StateCreator } from "zustand";
import type { UserDataInterface } from "../types/user-data.interface";
import type { RoomInterface } from "../types/room.interface";

export interface UserSlice {
  user?: UserDataInterface | null;
  rooms: RoomInterface[];
  setUser: (user: UserDataInterface, rooms?: RoomInterface[]) => void;
}

export const createUserSlice: StateCreator<UserSlice, [], []> = (set) => ({
  name: null,
  rooms: [],
  setUser: (user, rooms) => {
    set(() => ({ user, rooms }));
  },
});
