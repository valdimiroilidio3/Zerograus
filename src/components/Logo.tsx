import logo from "../assets/images/logo.png";

export function Logo({ className }: { className: string }) {
  return (
    <img
      src={logo}
      alt="Zero Graus Serviços, EI — Prestação de serviços e uniformes"
      width={478}
      height={250}
      className={`h-auto ${className}`}
    />
  );
}
