import referencias from "./src/data/referencias.json";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// O HTML deixa de transportar todas as fotos. Cada versão offline inclui
// os ficheiros com hash que o catálogo público usa, sem carregar o painel.
function catalogoOffline(): Plugin {
  let origin: string | undefined;
  let publicacoes: string;
  return {
    name: "catalogo-offline",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      const url = config.env.VITE_SUPABASE_URL;
      publicacoes = "catalogo-" + url;
      if (url) origin = new URL(url).origin;
    },
    transformIndexHtml() {
      if (origin) return [{
        tag: "link",
        attrs: { rel: "preconnect", href: origin, crossorigin: "anonymous" },
        injectTo: "head-prepend",
      }];
    },
    writeBundle({ dir }, bundle) {
      if (!dir) throw Error("Diretório de produção em falta");
      const files = Object.values(bundle);
      const main = files.find(file => file.type === "chunk" && file.isEntry);
      if (!main) throw Error("Entrada do catálogo em falta");
      const entry = "/" + main.fileName;
      const assets = files.map(file => file.fileName)
        .filter(file => file.startsWith("assets/") && !file.startsWith("assets/Admin-"))
        .map(file => "/" + file).sort();
      // As imagens em public/ não recebem hash do Vite. Uma troca de foto
      // também tem de invalidar a versão anterior do service worker.
      const hash = createHash("sha256").update(JSON.stringify(assets));
      for (const file of readdirSync(path.join(__dirname, "public/emmanuel")).sort()) {
        if (!file.endsWith(".webp")) continue;
        assets.push("/emmanuel/" + file);
        hash.update(file).update(readFileSync(path.join(__dirname, "public/emmanuel", file)));
      }
      const version = hash.digest("hex").slice(0, 16);
      const worker = readFileSync(path.join(__dirname, "public/sw.js"), "utf8")
        .replace("__BUILD__", version)
        .replace("/* publications */ null", JSON.stringify(publicacoes))
        .replace("/* bundle */", JSON.stringify(assets).slice(1, -1))
        .replace("/* entry */ null", JSON.stringify(entry));
      writeFileSync(path.join(dir, "sw.js"), worker);
    },
  };
}

export default defineConfig({
  // Só as descrições acessíveis são públicas, não as notas editoriais e fontes.
  define: {
    __CATALOGO_PUBLICADO__: JSON.stringify(new Date().toISOString()),
    __ALT_PRODUTOS__: JSON.stringify(
      Object.fromEntries(Object.entries(referencias).map(([id, foto]) => [id, foto.alt])),
    ),
  },
  plugins: [react(), tailwindcss(), catalogoOffline()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
