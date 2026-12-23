import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Publicacao, privado } from "./data/publicacao";
import { Admin } from "./admin/Admin";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {privado ? <Admin /> : <Publicacao><App /></Publicacao>}
  </StrictMode>
);
