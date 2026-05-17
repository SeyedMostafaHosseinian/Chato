import { Outlet, useNavigate } from "react-router-dom";
import { useSocketContext } from "./contexts/useSocketContext";
import { useEffect } from "react";

function App() {
  const { isConnected, socket, onEvent, sendMessage } = useSocketContext();
  const navigate = useNavigate();
  useEffect(() => {
    if (isConnected) {
      sendMessage("check_auth", {});
      onEvent("authentication_state", (data) => {
        if (!data.success) navigate("auth");
      });
    }
  }, [isConnected, socket]);
  return (
    <div className="w-full h-screen flex justify-between items-start">
      <div className="fixed top-4 right-1/2 rounded-full border shadow-lg bg-white border-gray-300 px-4 py-2 flex item-center justify-between gap-x-2">
        <span
          className={`transition-all w-5 h-5 rounded-full ${
            isConnected ? "bg-green-500" : "bg-yellow-500"
          }`}
        ></span>
        <span className="text-gray-500 font-medium">
          {isConnected ? "Connected" : "Connecting..."}
        </span>
      </div>
      <Outlet></Outlet>
    </div>
  );
}

export default App;
