import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
// Paso 33: estilos compartidos de NEXO. El orden importa: primero los valores, luego quien los usa.
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
// Lo propio del laboratorio (rejilla, tarjetas, buscador), también con tokens.
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
