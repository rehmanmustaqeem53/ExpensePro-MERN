
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx";
import AuthProvider from "./context/AuthContext.jsx";
import SocketManager from "./components/common/SocketManager.jsx";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <SocketManager />
      <App />
    </AuthProvider>
  </React.StrictMode>
);
