import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Auth from "./components/Auth.tsx";
import Chat from "./components/Chat.tsx";
import { SocketProvider } from "./contexts/socket/SocketContextProvidet.tsx";
import ChatDisplay from "./components/ChatDisplay.tsx";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <SocketProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/" element={<App />}>
          <Route path="chat" element={<Chat />}>
            <Route path=":id" element={<ChatDisplay />} />
          </Route>
          <Route path="auth" element={<Auth />} />
        </Route>
      </Routes>
    </SocketProvider>
  </BrowserRouter>
);
