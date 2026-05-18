import { useNavigate } from "react-router-dom";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { useEffect, useState } from "react";

export default function CheckAuth() {
  const { isConnected, socket, onEvent, sendMessage, isConnecting } =
    useSocketContext();
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);
  useEffect(() => {
    if (isConnected) {
      sendMessage("check_auth", {});
      onEvent("authentication_state", (data) => {
        setIsChecking(false);
        if (!data.success) navigate("auth");
        else navigate("chat");
      });
    }
  }, [isConnected, socket]);

  return (
    <>
      {(isChecking || isConnecting) && (
        <div className="fixed inset-0 backdrop-blur-sm"></div>
      )}
      ;
    </>
  );
}
