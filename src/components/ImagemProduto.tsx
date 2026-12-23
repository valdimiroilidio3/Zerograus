import { Package } from "lucide-react";
import { useDados } from "../data/publicacao";

declare const __ALT_PRODUTOS__: Record<string, string>;

const imagens = import.meta.glob<string>("../assets/produtos/*.webp", {
  eager: true,
  import: "default",
});

export function originalProduto(id: string) {
  return imagens[`../assets/produtos/${id}.webp`];
}

export function ImagemProduto({
  id,
  miniatura = false,
}: {
  id: string;
  miniatura?: boolean;
}) {
  const produto = useDados().produtos.find((p) => p.id === id);
  const src = produto?.foto ?? originalProduto(id);
  const alt =
    produto?.alt ??
    (produto?.foto ? produto.nome : undefined) ??
    __ALT_PRODUTOS__[id];
  if (!src || !alt)
    return (
      <div
        aria-hidden="true"
        className={`grid place-items-center rounded-lg bg-paper-2 text-graphite ${miniatura ? "size-14 shrink-0 sm:size-16" : "mb-5 aspect-square w-full max-w-52"}`}
      >
        <Package size={miniatura ? 22 : 36} strokeWidth={1.25} />
      </div>
    );

  if (miniatura) {
    return (
      <img
        src={src}
        alt=""
        width={64}
        height={64}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        className="size-14 shrink-0 rounded bg-paper-2 object-cover sm:size-16"
      />
    );
  }

  return (
    <div className="mb-5 max-w-52">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        width={208}
        height={208}
        className="aspect-square w-full rounded bg-paper-2 object-cover"
      />
    </div>
  );
}
