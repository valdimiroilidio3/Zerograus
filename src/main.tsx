import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Publicacao, privado } from "./data/publicacao";

import App from "./App";

const Admin = lazy(() => import("./admin/Admin").then(({ Admin }) => ({ default: Admin })));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {privado ? (
      <Suspense fallback={<p role="status" className="p-6">A abrir gestão…</p>}>
        <Admin />
      </Suspense>
    ) : <Publicacao><App /></Publicacao>}
  </StrictMode>
);
