import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import LoginGate from "./auth/LoginGate";
import Contador from "./pages/Contador";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <LoginGate>
        <BrowserRouter basename="/contador">
          <Contador />
        </BrowserRouter>
      </LoginGate>
    </AuthProvider>
  </React.StrictMode>
);
