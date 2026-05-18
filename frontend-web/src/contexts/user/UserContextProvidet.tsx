import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  return <UserContext.Provider value={{}}>{children}</UserContext.Provider>;
}
