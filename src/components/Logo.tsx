import simbolo from "../assets/images/zero-graus.svg";
import "./Logo.css";

export function Logo({ variante = "nav" }: { variante?: "nav" | "intro" | "rodape" }) {
  return (
    <span className={`marca marca-${variante}`}>
      <img src={simbolo} width="100" height="100" alt="" />
      <span className="marca-nome">
        Zero Graus
        <span>Uniformes</span>
      </span>
    </span>
  );
}
