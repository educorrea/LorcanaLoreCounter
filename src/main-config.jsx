import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import LoginGate from "./auth/LoginGate";
import Config from "./pages/Config";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <LoginGate>
        <BrowserRouter basename="/config">
          <Config />
        </BrowserRouter>
      </LoginGate>
    </AuthProvider>
  </React.StrictMode>
);
