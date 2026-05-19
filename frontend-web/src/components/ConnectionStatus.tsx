import { useSocketContext } from "../contexts/socket/useSocketContext";

export default function ConnectionStatus() {
  const { isConnected } = useSocketContext();
  return (
    <div
      className={`fixed top-2 left-4 rounded-full border shadow-lg bg-white border-gray-300 px-3 py-2 flex items-center justify-between gap-x-2  transition-all duration-700 ${
        isConnected ? "opacity-0 -z-10" : "z-40"
      }`}
    >
      <span
        className={`transition-all w-5 h-5 rounded-full ${
          isConnected ? "bg-green-600" : "bg-yellow-500 animate-pulse"
        }`}
      ></span>
      <span className="text-gray-500 font-medium">
        {isConnected ? "Connected" : "Connecting..."}
      </span>
    </div>
  );
}
