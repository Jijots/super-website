import { Link } from "react-router-dom";
import { socials } from "../data/site";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/company", label: "Company" },
  { to: "/projects", label: "Projects" },
  { to: "/services", label: "Services" },
  { to: "/news", label: "News" },
];

export default function Footer() {
  return (
    <footer className="border-t-2 border-brown/30 px-6 pb-10 pt-16 md:px-10">
      <div className="flex flex-col gap-8 pt-2 text-sm uppercase tracking-wide md:flex-row md:items-center md:justify-between">
        <nav className="flex flex-wrap gap-6">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="transition-colors hover:text-gold">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap gap-6 text-ink/50">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <p className="mt-8 text-xs text-ink/40">
        © {new Date().getFullYear()} Super! Entertainment. All rights reserved.
      </p>
    </footer>
  );
}
