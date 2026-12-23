import { useSyncExternalStore } from "react";
import { caminho, prever, useDados } from "../data/publicacao";

const desktop = matchMedia("(min-width: 64rem) and (aspect-ratio > 1/1)");
function observar(atualizar: () => void) {
  desktop.addEventListener("change", atualizar);
  return () => desktop.removeEventListener("change", atualizar);
}

export function useEmmanuel() {
  const { escola } = useDados();
  return (
    caminho === "colegioemanuel" || (prever && escola === "Colégio Emmanuel")
  );
}

export function useVitrine() {
  const emmanuel = useEmmanuel();
  const largo = useSyncExternalStore(observar, () => desktop.matches);
  return emmanuel && largo;
}
