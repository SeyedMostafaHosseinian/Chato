import { Outlet } from "react-router-dom";
import { ChatList } from "./ChatList";

export default function Chat() {
  return (
    <div className="w-full h-screen flex justify-between items-start">
      <ChatList />
      <Outlet></Outlet>
    </div>
  );
}
