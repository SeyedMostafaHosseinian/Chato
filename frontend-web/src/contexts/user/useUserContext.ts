import { useContext } from "react";
import { UserContext } from "./UserContext";

export const useUserContext = (): { isLogin: boolean } => {
  return useContext(UserContext);
};
