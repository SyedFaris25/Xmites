import React from "react";
import ReactDOM from "react-dom/client";
// Load Sentry Client Config first to monitor load-time errors
import "./config/sentry.client.js";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
