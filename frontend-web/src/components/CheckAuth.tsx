import { useNavigate } from "react-router-dom";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { useEffect, useState } from "react";
import { useBoundStore } from "../store/store";
import type { AuthResponse } from "../types/auth-response";

export default function CheckAuth() {
  const { isConnected, socket, onEvent, sendMessage, isConnecting } =
    useSocketContext();
  const { setUser } = useBoundStore();
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);
  useEffect(() => {
    if (isConnected) {
      sendMessage("check_auth", {});
      onEvent("authentication_state", (response: AuthResponse) => {
        setIsChecking(false);
        if (!response.success) navigate("auth");
        else {
          const { rooms, user } = response?.data || { rooms: [], user: null };
          setUser(user, rooms);
        }
      });
    }
  }, [isConnected, socket]);

  return (
    <>
      {(isChecking || isConnecting) && (
        <div className="fixed inset-0 backdrop-blur-sm"></div>
      )}
    </>
  );
}
