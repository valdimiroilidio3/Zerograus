import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { caminho, prever, useDados } from "../data/publicacao";

export function GuardarPdf() {
  const dados = useDados();
  const [ocupado, preparar] = useState(false);
  const [erro, avisar] = useState(false);
  if (prever) return null;

  async function guardar() {
    preparar(true);
    avisar(false);
    try {
      // O módulo também é guardado pelo service worker, mas não atrasa o arranque.
      const { gerarPdf } = await import("../data/pdf");
      const pdf = await gerarPdf(dados);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(pdf);
      link.download = `catalogo-${caminho || "zero-graus"}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    } catch {
      avisar(true);
    } finally {
      preparar(false);
    }
  }

  return (
    <div className="guardar-pdf">
      <button
        type="button"
        disabled={ocupado}
        onClick={guardar}
        className="flex h-10 cursor-pointer min-w-10 items-center justify-center gap-1.5 rounded-full bg-zg-deep px-2 text-xs font-semibold text-white hover:bg-zg-ink disabled:cursor-wait sm:gap-2 sm:px-4 sm:text-sm"
        aria-label={ocupado ? "A preparar o PDF" : "Guardar PDF"}
        aria-busy={ocupado}
      >
        {ocupado ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        <span>
          <span className="hidden sm:inline">
            {ocupado ? "A preparar " : "Guardar "}
          </span>
          PDF
        </span>
      </button>
      {erro && (
        <div role="alert">
          <button
            type="button"
            className="absolute right-4 top-full mt-2 max-w-[90vw] rounded-xl bg-zg-deep p-4 text-sm text-white shadow-lg"
            onClick={() => avisar(false)}
          >
            Não foi possível guardar o PDF. Verifica a ligação e tenta
            novamente. ×
          </button>
        </div>
      )}
    </div>
  );
}
