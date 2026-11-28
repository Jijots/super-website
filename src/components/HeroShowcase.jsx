import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const FILM_MS = 5600;

export default function HeroShowcase({ films }) {
  const [film, setFilm] = useState(0);
  const slides = [{ slug: "super-intro", cover: "/images/new-content/cinema-super.jpg" }, ...films];

  // Cross-fade the films underneath the floating lockup.
  useEffect(() => {
    if (slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setFilm((f) => (f + 1) % slides.length), FILM_MS);
    return () => clearInterval(id);
  }, [slides.length]);

  const current = slides[film];

  return (
    <div className="relative h-[62vh] min-h-[26rem] w-full overflow-hidden bg-ink md:h-[78vh] md:min-h-[30rem]">
      {slides.map((f, i) => (
        <div key={f.slug} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: i === film ? 1 : 0 }} aria-hidden="true">
          {f.slug === "super-intro" && <img src={f.cover} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />}
          <img
            src={f.cover}
            alt=""
            className={`absolute inset-0 h-full w-full ${f.slug === "super-intro" ? "object-contain" : "object-cover"}`}
            loading={i === 0 ? "eager" : "lazy"}
          />
        </div>
      ))}

      {/* Keeps the title and the lockup legible whatever the still is doing. */}
      <div className={`absolute inset-0 bg-gradient-to-b ${current?.slug === "super-intro" ? "from-black/10 via-transparent to-black/40" : "from-black/40 via-black/15 to-black/70"}`} />

      {/* The film, named plainly. Geo asked for normal Space Grotesk here, not
          the display face, so the lettering above stays the loud thing. */}
      {current?.slug === "super-intro" ? (
        <span className="absolute bottom-8 left-6 text-xs font-bold uppercase tracking-[0.22em] text-paper md:left-10">
          This is not AI
        </span>
      ) : current && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center px-6 pb-[8%]">
          <Link
            to={`/projects/${current.slug}`}
            className="group block text-center"
          >
            <span className="block text-xl font-medium text-paper transition-colors group-hover:text-super-red md:text-2xl">
              {current.title}
              {current.year ? ` (${current.year})` : ""}
            </span>
            {current.director && (
              <span className="mt-1.5 block text-xs uppercase tracking-[0.18em] text-paper/70">
                dir. {current.director}
              </span>
            )}
          </Link>
        </div>
      )}

    </div>
  );
}
