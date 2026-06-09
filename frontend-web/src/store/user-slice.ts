import type { MessageInterface } from "./../types/message.interface";
import type { StateCreator } from "zustand";
import type { UserDataInterface } from "../types/user-data.interface";
import type { RoomInterface } from "../types/room.interface";
import { produce } from "immer";

export interface UserSlice {
  user?: UserDataInterface | null;
  rooms: RoomInterface[];
  contactsStatus: Record<string, boolean>;
  firstUnreadMessage: { roomId: string; message: MessageInterface } | null;
  setUser: (user: UserDataInterface, rooms?: RoomInterface[]) => void;
  addMessagesToRoom: (messages: MessageInterface[], roomId: string) => void;
  updateMessageData: (message: MessageInterface, roomId: string) => void;
  updateContactStatus: (username: string, isOnline: boolean) => void;
  setFirstUnreadMessage: (roomId: string, message: MessageInterface) => void;
}

export const createUserSlice: StateCreator<UserSlice, [], []> = (set) => ({
  user: null,
  rooms: [],
  contactsStatus: {},
  firstUnreadMessage: null,
  setUser: (user, rooms) => {
    const contactsStatus =
      rooms?.reduce<Record<string, boolean>>((statuses, room) => {
        room.users.forEach((roomUser) => {
          if (roomUser.name !== user.name) {
            statuses[roomUser.name] = roomUser.isOnline;
          }
        });
        return statuses;
      }, {}) || {};

    set(() => ({ user, rooms: rooms || [], contactsStatus }));
  },
  addMessagesToRoom: (messages: MessageInterface[], roomId: string) =>
    set(
      produce((state: UserSlice) => {
        messages.forEach((message) => {
          const foundRoom = state.rooms.find((r) => r.id === roomId);
          if (!foundRoom) return;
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
        if (!foundRoom) return;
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
  updateContactStatus: (username: string, isOnline: boolean) =>
    set(
      produce((state: UserSlice) => {
        state.contactsStatus[username] = isOnline;
        state.rooms.forEach((room) => {
          room.users.forEach((roomUser) => {
            if (roomUser.name === username) {
              roomUser.isOnline = isOnline;
            }
          });
        });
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
