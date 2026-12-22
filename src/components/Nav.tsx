import { Component as KineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { Logo } from "./Logo";

const links = [
  { href: "#topo", texto: "Início" },
  { href: "#catalogo", texto: "Catálogo" },
  { href: "#tamanhos", texto: "Tamanhos e preços" },
  { href: "#acessorios", texto: "Acessórios" },
  { href: "#contactos", texto: "Contactos" },
];

export function Nav() {
  return <KineticNavigation links={links} logo={<Logo />} />;
}
