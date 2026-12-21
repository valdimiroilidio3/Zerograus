import acessorios from "../assets/images/acessorios.webp";
import calcas from "../assets/images/calcas.webp";
import calcotes from "../assets/images/calcotes.webp";
import camisas from "../assets/images/camisas.webp";
import hero from "../assets/images/hero.webp";
import polos from "../assets/images/polos.webp";
import puloveres from "../assets/images/puloveres.webp";
import saias from "../assets/images/saias.webp";
import sapatos from "../assets/images/sapatos.webp";
import treino from "../assets/images/treino.webp";
import tshirts from "../assets/images/tshirts.webp";

const mapa: Record<string, string> = {
  acessorios,
  calcas,
  calcotes,
  camisas,
  hero,
  polos,
  puloveres,
  saias,
  sapatos,
  treino,
  tshirts,
};

/** Resolve o campo `imagem` do catálogo para o asset empacotado (WebP local). */
export function img(caminho: string): string {
  const chave = caminho.replace(/^images\//, "").replace(/\.(jpg|webp)$/, "");
  return mapa[chave] ?? mapa.hero;
}
