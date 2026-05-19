import { Outlet } from "react-router-dom";
import CheckAuth from "./components/CheckAuth";
import ConnectionStatus from "./components/ConnectionStatus";

function App() {
  return (
    <div className="w-full h-screen flex justify-between items-start">
      <ConnectionStatus />
      <Outlet></Outlet>
      <CheckAuth />
    </div>
  );
}

export default App;
