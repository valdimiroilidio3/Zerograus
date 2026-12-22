import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import "./sterling-gate-kinetic-navigation.css";

if (typeof window !== "undefined") gsap.registerPlugin(CustomEase);

const demoLinks = ["About us", "Our work", "Services", "Blog", "Contact us"].map((texto) => ({
  texto,
  href: `#${texto.toLowerCase().replace(/ /g, "-")}`,
}));

type Props = {
  links?: readonly { href: string; texto: string }[];
  logo?: ReactNode;
};

function AmbientShapes({ active }: { active: number | null }) {
  const shapes = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (active === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".active .shape-element",
        { scale: 0.5, opacity: 0, rotation: -10 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          transformOrigin: "center",
          duration: 0.6,
          stagger: 0.08,
          ease: "back.out(1.7)",
        },
      );
    }, shapes);
    return () => ctx.revert();
  }, [active]);

  const motifs = [
    [
      [80, 120, 40],
      [300, 80, 60],
      [200, 300, 80],
      [350, 280, 30],
    ].map(([cx, cy, r]) => <circle className="shape-element" key={cx} cx={cx} cy={cy} r={r} />),
    <g fill="none" stroke="currentColor">
      <path className="shape-element" d="M0 200 Q100 100 200 200 T400 200" strokeWidth="60" />
      <path className="shape-element" d="M0 280 Q100 180 200 280 T400 280" strokeWidth="40" />
    </g>,
    [8, 12, 10, 6].map((radius, row) => (
      <g key={row}>
        {Array.from({ length: row % 2 ? 3 : 4 }, (_, column) => (
          <circle
            className="shape-element"
            key={column}
            cx={(row % 2 ? 100 : 50) + column * 100}
            cy={50 + row * 100}
            r={radius}
          />
        ))}
      </g>
    )),
    <g>
      <path className="shape-element" d="M100 100 Q150 50 200 100 T200 200 T100 200 T100 100" />
      <path className="shape-element" d="M250 200 Q300 150 350 200 T350 300 T250 300 T250 200" />
    </g>,
    [0, 100, 200].map((x) => (
      <line
        className="shape-element"
        key={x}
        x1={x}
        y1={x === 0 ? 100 : 0}
        x2={x === 0 ? 300 : 400}
        y2={x === 200 ? 200 : 400}
        stroke="currentColor"
        strokeWidth={30 - x / 20}
      />
    )),
  ];
  return (
    <div ref={shapes} className="ambient-background-shapes" aria-hidden="true">
      {motifs.map((motif, i) => (
        <svg key={i} viewBox="0 0 400 400" className={`bg-shape ${active === i ? "active" : ""}`}>
          {motif}
        </svg>
      ))}
    </div>
  );
}

export function Component({ links = demoLinks, logo }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const close = () => {
    setActive(null);
    setIsMenuOpen(false);
  };

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel || (!isMenuOpen && !panel.open)) return;
    if (isMenuOpen) panel.showModal();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (!isMenuOpen) panel.close();
      return;
    }
    const ctx = gsap.context(() => {
      const ease = CustomEase.create("", "0.65,0.01,0.05,0.99");
      const tl = gsap.timeline({ defaults: { ease, duration: 0.65 } });
      if (isMenuOpen) {
        tl.from(".overlay", { opacity: 0 }, 0)
          .from(".backdrop-layer", { xPercent: 101, stagger: 0.1, duration: 0.55 }, 0)
          .from(".menu-button-icon", { rotation: -90, scale: 0, duration: 0.4 }, 0)
          .from(".nav-link", { yPercent: 140, rotation: 10, stagger: 0.05 }, 0.3)
          .from("[data-menu-fade]", { opacity: 0, y: 12 }, 0.45);
      } else {
        tl.to(".menu-content", { xPercent: 102, duration: 0.45 }, 0)
          .to(".overlay", { opacity: 0, duration: 0.45 }, 0)
          .to(".menu-button-icon", { rotation: 90, scale: 0, duration: 0.38 }, 0)
          .call(() => panel.close());
      }
    }, panel);
    return () => ctx.revert();
  }, [isMenuOpen]);

  return (
    <div className="sterling">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-paper/85 backdrop-blur-xl">
        <div className="nav-row">
          <a href={links[0]?.href ?? "#"} aria-label="Início" className="flex min-h-11 items-center">
            {logo ?? "Sterling Gate"}
          </a>
          <button
            className="nav-close-btn"
            type="button"
            aria-label="Abrir menu"
            aria-controls={id}
            aria-expanded={isMenuOpen}
            aria-haspopup="dialog"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu aria-hidden="true" size={26} strokeWidth={1.7} />
          </button>
        </div>
      </header>
      <dialog
        ref={dialog}
        id={id}
        aria-label="Menu principal"
        className="nav-overlay-wrapper"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="overlay" onClick={close} aria-hidden="true" />
        <div className="nav-row dialog-controls">
          <button type="button" className="nav-close-btn" aria-label="Fechar menu" onClick={close}>
            <X className="menu-button-icon" size={26} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
        <nav className="menu-content" aria-label="Principal">
          <div className="menu-bg" aria-hidden="true">
            <div className="backdrop-layer first" />
            <div className="backdrop-layer second" />
            <div className="backdrop-layer" />
            <AmbientShapes active={active === null ? null : active % 5} />
          </div>
          <div className="menu-content-wrapper">
            <p data-menu-fade className="u-label text-graphite">
              Navegação
            </p>
            <ul className="menu-list">
              {links.map(({ href, texto }, i) => (
                <li key={href} className="menu-list-item">
                  <a
                    href={href}
                    className="nav-link"
                    data-active={active === i}
                    onClick={close}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                  >
                    <span className="nav-link-hover-bg" />
                    <span className="u-num text-xs" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{texto}</span>
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.5} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </dialog>
    </div>
  );
}
