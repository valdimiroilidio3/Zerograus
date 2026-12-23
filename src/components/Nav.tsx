import { useDados } from "../data/publicacao";
import { GuardarPdf } from "./GuardarPdf";
import { Consulta } from "./Consulta";
import { Component as KineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { Logo } from "./Logo";

const links = [
  { href: "#topo", texto: "Início" },
  { href: "#catalogo", texto: "Catálogo" },
  { href: "#acessorios", texto: "Acessórios" },
  { href: "#contactos", texto: "Contactos" },
];

export function Nav() {
  const { ids } = useDados();
  return (
    <KineticNavigation
      links={
        ids.includes("acessorios")
          ? links
          : links.filter((l) => l.href !== "#acessorios")
      }
      logo={<Logo />}
      actions={
        <>
          <GuardarPdf />
          <Consulta />
        </>
      }
    />
  );
}
