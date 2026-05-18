import { Outlet } from "react-router-dom";
import { useSocketContext } from "./contexts/socket/useSocketContext";
import CheckAuth from "./components/CheckAuth";

function App() {
  const { isConnected } = useSocketContext();

  return (
    <div className="w-full h-screen flex justify-between items-start">
      {/* connection status */}
      <div className="fixed top-4 right-1/2 rounded-full border shadow-lg bg-white border-gray-300 px-3 py-2 flex items-center justify-between gap-x-2 z-40">
        <span
          className={`transition-all w-5 h-5 rounded-full ${
            isConnected ? "bg-green-600" : "bg-yellow-500 animate-pulse"
          }`}
        ></span>
        <span className="text-gray-500 font-medium">
          {isConnected ? "Connected" : "Connecting..."}
        </span>
      </div>
      <Outlet></Outlet>
      <CheckAuth />
    </div>
  );
}

export default App;
