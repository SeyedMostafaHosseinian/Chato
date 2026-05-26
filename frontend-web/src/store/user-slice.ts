import type { MessageInterface } from "./../types/message.interface";
import type { StateCreator } from "zustand";
import type { UserDataInterface } from "../types/user-data.interface";
import type { RoomInterface } from "../types/room.interface";
import { produce } from "immer";

export interface UserSlice {
  user?: UserDataInterface | null;
  rooms: RoomInterface[];
  firstUnreadMessage: { roomId: string; message: MessageInterface };
  setUser: (user: UserDataInterface, rooms?: RoomInterface[]) => void;
  addMessagesToRoom: (messages: MessageInterface[], roomId: string) => void;
  updateMessageData: (message: MessageInterface, roomId: string) => void;
  setFirstUnreadMessage: (roomId: string, message: MessageInterface) => void;
}

export const createUserSlice: StateCreator<UserSlice, [], []> = (set) => ({
  name: null,
  rooms: [],
  firstUnreadMessage: null,
  setUser: (user, rooms) => {
    set(() => ({ user, rooms }));
  },
  addMessagesToRoom: (messages: MessageInterface[], roomId: string) =>
    set(
      produce((state: UserSlice) => {
        messages.forEach((message) => {
          const foundRoom = state.rooms.find((r) => r.id === roomId);
          // prevent repetitive message
          const foundMessage = foundRoom.messages.find(
            (m) => m.idFromClient === message.idFromClient
          );
          if (foundMessage) {
            foundMessage.id = message.id;
            foundMessage.isSent = message.isSent;
            return;
          }
          foundRoom.messages.push(message);
        });
      })
    ),
  updateMessageData: (newMessageData: MessageInterface, roomId: string) =>
    set(
      produce((state: UserSlice) => {
        const foundRoom = state.rooms.find((r) => r.id === roomId);
        const currentMessageData = foundRoom.messages.find((m) => {
          return m.idFromClient === newMessageData.idFromClient;
        });
        const messageIndex = foundRoom.messages.findIndex(
          (msg) => msg.id === newMessageData.id
        );
        if (currentMessageData) {
          foundRoom.messages[messageIndex] = {
            ...currentMessageData,
            ...newMessageData,
          };
        }
      })
    ),
  setFirstUnreadMessage: (roomId: string, message: MessageInterface) =>
    set(
      produce((state: UserSlice) => {
        if (!roomId && !message) {
          state.firstUnreadMessage = null;
          return;
        }
        if (state.firstUnreadMessage?.roomId) return;
        state.firstUnreadMessage = {
          roomId,
          message,
        };
      })
    ),
});
