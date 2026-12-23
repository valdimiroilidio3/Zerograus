import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { useDados } from "./publicacao";
import { mt, type Faixa } from "./catalogo";
import { conteudo } from "./visual";
import { originalProduto } from "../components/ImagemProduto";
import logo from "../assets/images/zero-graus.svg";

const azul = rgb(0.055, 0.18, 0.36);
const laranja = rgb(0.8, 0.26, 0.04);
const cinza = rgb(0.27, 0.33, 0.42);
const linha = rgb(0.86, 0.89, 0.92);
const papel = rgb(0.96, 0.97, 0.98);
const largura = 595,
  altura = 842,
  margem = 30;

// Só as fotografias são rasterizadas. Preços, nomes e tamanhos continuam
// pesquisáveis no leitor de PDF e nítidos na impressão A4.
async function imagem(doc: PDFDocument, src: string, lado = 330) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = lado;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, lado, lado);
  const escala = lado / Math.max(img.naturalWidth, img.naturalHeight);
  const w = img.naturalWidth * escala,
    h = img.naturalHeight * escala;
  ctx.drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h);
  return doc.embedJpg(canvas.toDataURL("image/jpeg", 0.86));
}

function tamanhos(f: Faixa, unitario: boolean) {
  if (f.europeus) return [`Original: ${f.label}`, `Europeia: ${f.europeus}`];
  if (f.pares)
    return [
      `Original: ${f.pares.map(([n]) => n).join(", ")}`,
      `Europeia: ${f.pares.map(([, n]) => n).join(", ")}`,
    ];
  return [f.label ?? (unitario ? "Preço unitário" : "Não indicado")];
}

export async function gerarPdf(dados: ReturnType<typeof useDados>) {
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const forte = await doc.embedFont(StandardFonts.HelveticaBold);
  const letras = new Set(normal.getCharacterSet());
  const limpar = (texto: string) =>
    Array.from(texto.normalize().replace(/\s+/g, " "), (c) =>
      letras.has(c.codePointAt(0)!) ? c : "?",
    )
      .join("")
      .trim();
  const titulo = dados.escola ?? "Catálogo de uniformes";
  const data = new Date(dados.atualizado).toLocaleDateString("pt-PT", {
    timeZone: "Africa/Maputo",
  });
  doc.setTitle(`${titulo} · Zero Graus`);
  doc.setAuthor("Zero Graus Uniformes");
  const marca = await imagem(doc, logo, 140);
  let pagina: PDFPage;

  function texto(
    valor: string,
    x: number,
    y: number,
    tamanho: number,
    fonte = normal,
    cor = azul,
    limite = largura - x - margem,
    direita = false,
  ) {
    const str = limpar(valor);
    const size = Math.min(
      tamanho,
      (tamanho * limite) / fonte.widthOfTextAtSize(str, tamanho),
    );
    pagina.drawText(str, {
      x: direita ? x - fonte.widthOfTextAtSize(str, size) : x,
      y: altura - y,
      size,
      font: fonte,
      color: cor,
    });
  }
  function bloco(
    x: number,
    y: number,
    width: number,
    height: number,
    color = linha,
  ) {
    pagina.drawRectangle({ x, y: altura - y - height, width, height, color });
  }
  function partir(valor: string, fonte: PDFFont, tamanho: number, max: number) {
    const linhas: string[] = [];
    let atual = "";
    for (const palavra of limpar(valor).split(" ")) {
      const seguinte = atual ? `${atual} ${palavra}` : palavra;
      if (atual && fonte.widthOfTextAtSize(seguinte, tamanho) > max) {
        linhas.push(atual);
        atual = palavra;
      } else atual = seguinte;
    }
    return [...linhas, atual];
  }

  const contactos = [
    ...partir(
      `+258   ${dados.contactos.telefones.join("   /   ")}`,
      forte,
      10,
      525,
    ),
    ...dados.contactos.moradas.flatMap((m) => partir(m, normal, 9, 525)),
  ];
  // As listas longas de contactos usam uma folha própria em vez de cobrir os preços.
  const separado = contactos.length > 5;
  const fim = separado ? 780 : 788 - contactos.length * 12;
  const inicio = 118;
  let y = inicio;
  function folha() {
    pagina = doc.addPage([largura, altura]);
    pagina.drawImage(marca, {
      x: margem,
      y: altura - 53,
      width: 32,
      height: 32,
    });
    texto("Zero Graus", 68, 37, 16, forte);
    texto("U N I F O R M E S", 68, 49, 8, forte, cinza);
    texto(
      conteudo(dados.visual, "cotacao"),
      565,
      36,
      12,
      forte,
      laranja,
      340,
      true,
    );
    texto(
      `Atualizado a ${data}   /   ${dados.produtos.length} artigos`,
      565,
      50,
      9,
      normal,
      cinza,
      340,
      true,
    );
    texto(titulo, margem, 82, 24, forte);
    bloco(margem, 94, 535, 24, azul);
    bloco(margem, 94, 4, 24, rgb(1, 0.5, 0.17));
    const branco = rgb(1, 1, 1);
    texto("MODELO", 42, 109, 9, forte, branco);
    texto("TAMANHO", 313, 109, 9, forte, branco);
    texto("PREÇO", 553, 109, 9, forte, branco, 70, true);
    y = inicio;
  }

  // Distribuir os modelos por 4 ou 5 linhas, evitando uma última folha
  // com apenas uma referência quando o catálogo tem 16 artigos.
  const paginasPrevistas = Math.max(1, Math.ceil(dados.produtos.length / 5));
  const porFolha = Math.max(
    1,
    Math.ceil(dados.produtos.length / paginasPrevistas),
  );
  const minimo = Math.min(158, Math.floor((fim - inicio) / porFolha));
  folha();
  for (const categoria of dados.categorias) {
    for (const p of dados.produtos.filter(
      (p) => p.categoria === categoria.id,
    )) {
      const src = p.foto ?? originalProduto(p.id);
      const foto = src ? await imagem(doc, src) : null;
      const nome = partir(p.nome, forte, 14, 150);
      const grupos = p.faixas.map((f) => {
        const linhas = tamanhos(f, p.categoria === "acessorios").flatMap((t) =>
          partir(t, normal, 10, 158),
        );
        return { linhas, preco: mt(f.price), h: 10 + linhas.length * 12 };
      });
      // Manter o artigo inteiro na página sempre que possível; repetir a
      // identificação se uma edição tiver mais faixas do que cabem numa folha.
      let indice = 0;
      while (indice < grupos.length) {
        let tabela = 0;
        const inicioGrupo = indice;
        while (
          indice < grupos.length &&
          tabela + grupos[indice].h <= fim - inicio - 16
        ) {
          tabela += grupos[indice++].h;
        }
        const h = Math.max(minimo, tabela + 16, 46 + nome.length * 16);
        if (y + h > fim) folha();
        const centro = y + h / 2;
        if (foto) {
          pagina!.drawImage(foto, {
            x: margem,
            y: altura - centro - 50,
            width: 100,
            height: 100,
          });
        } else {
          bloco(margem, centro - 50, 100, 100, papel);
          texto("Sem fotografia", margem + 16, centro + 3, 10, normal, cinza);
        }
        const topo = centro - nome.length * 8;
        texto(
          `${categoria.num}   /   ${categoria.nome.toUpperCase()}`,
          143,
          topo - 4,
          9,
          forte,
          laranja,
          150,
        );
        nome.forEach((s, i) =>
          texto(s, 143, topo + 16 + i * 16, 14, forte, azul, 150),
        );
        let cursor = centro - tabela / 2;
        for (const [i, grupo] of grupos.slice(inicioGrupo, indice).entries()) {
          if (i % 2 === 0) bloco(303, cursor, 262, grupo.h, papel);
          grupo.linhas.forEach((s, j) =>
            texto(s, 313, cursor + 14 + j * 12, 10, normal, cinza, 158),
          );
          texto(
            grupo.preco,
            553,
            cursor + grupo.h / 2 + 4,
            11,
            forte,
            azul,
            76,
            true,
          );
          cursor += grupo.h;
        }
        y += h;
        bloco(margem, y, 535, 0.6);
      }
    }
  }
  if (separado) {
    pagina = doc.addPage([largura, altura]);
    texto("Zero Graus  /  Contactos", margem, 58, 20, forte);
    texto(titulo, margem, 82, 14, forte, laranja);
    contactos.forEach((s, i) => texto(s, margem, 120 + i * 14, 10));
  }
  const folhas = doc.getPages();
  folhas.forEach((folha, i) => {
    pagina = folha;
    if (!separado)
      contactos.forEach((s, j) =>
        texto(
          s,
          margem,
          fim + 18 + j * 12,
          j ? 9 : 10,
          j ? normal : forte,
          cinza,
        ),
      );
    bloco(margem, 802, 535, 1);
    texto(
      "Zero Graus Uniformes   /   Preços em meticais (MT)",
      margem,
      820,
      9,
      normal,
      cinza,
    );
    texto(`${i + 1} / ${folhas.length}`, 565, 820, 10, forte, azul, 80, true);
  });
  return new Blob([new Uint8Array(await doc.save())], {
    type: "application/pdf",
  });
}
