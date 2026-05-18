import { immer } from "zustand/middleware/immer";
import { create } from "zustand";
import { createUserSlice, type UserSlice } from "./user-slice";

export const useBoundStore = create<UserSlice>()(
  immer((...a) => ({
    ...createUserSlice(...a),
  }))
);
