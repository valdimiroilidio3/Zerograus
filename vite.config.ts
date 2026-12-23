import referencias from "./src/data/referencias.json";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  // Só as descrições acessíveis são públicas, não as notas editoriais e fontes.
  define: {
    __CATALOGO_PUBLICADO__: JSON.stringify(new Date().toISOString()),
    __ALT_PRODUTOS__: JSON.stringify(
      Object.fromEntries(Object.entries(referencias).map(([id, foto]) => [id, foto.alt])),
    ),
  },
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
