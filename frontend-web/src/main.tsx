import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter, Routes, Route } from "react-router";
import Auth from "./components/Auth.tsx";
import { SocketProvider } from "./contexts/SocketContextProvidet.tsx";
import Chat from "./components/Chat.tsx";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <SocketProvider>
      <Routes>
        <Route path="/" element={<App />}>
          <Route path="chat" element={<Chat />} />
          <Route path="/auth" element={<Auth />} />
        </Route>
      </Routes>
    </SocketProvider>
  </BrowserRouter>
);
