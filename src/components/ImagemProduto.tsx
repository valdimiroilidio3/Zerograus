declare const __ALT_PRODUTOS__: Record<string, string>;

const imagens = import.meta.glob<string>("../assets/produtos/*.webp", {
  eager: true,
  import: "default",
});

export function ImagemProduto({ id, miniatura = false }: { id: string; miniatura?: boolean }) {
  const src = imagens[`../assets/produtos/${id}.webp`];
  const alt = __ALT_PRODUTOS__[id];
  if (!src || !alt) return null;

  if (miniatura) {
    return (
      <img
        src={src}
        alt=""
        width={64}
        height={64}
        loading="lazy"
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
        decoding="async"
        width={208}
        height={208}
        className="aspect-square w-full rounded bg-paper-2 object-cover"
      />
    </div>
  );
}
