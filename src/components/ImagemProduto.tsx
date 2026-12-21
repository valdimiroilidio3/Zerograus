import referencias from "../data/referencias.json";

const imagens = import.meta.glob<string>("../assets/produtos/*.webp", {
  eager: true,
  import: "default",
});

export function ImagemProduto({ id, miniatura = false }: { id: string; miniatura?: boolean }) {
  const src = imagens[`../assets/produtos/${id}.webp`];
  const referencia = referencias[id as keyof typeof referencias];
  if (!src || !referencia) return null;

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
    <figure className="mb-5 max-w-52">
      <img
        src={src}
        alt={referencia.alt}
        loading="lazy"
        decoding="async"
        width={208}
        height={208}
        className="aspect-square w-full rounded bg-paper-2 object-cover"
      />
      <figcaption className="mt-2 text-xs leading-relaxed text-graphite">
        {"nota" in referencia ? referencia.nota : "Imagem ilustrativa"}
      </figcaption>
    </figure>
  );
}
