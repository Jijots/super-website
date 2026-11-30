import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, projects } from "../data/projects";

function ProjectStill({ project, index }) {
  const images = [...new Set([project.cover, ...(project.stills ?? [])].filter(Boolean))];
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const delay = 3900 + ((index * 977 + project.slug.length * 181) % 2600);
    const timer = window.setInterval(() => setActive((i) => (i + 1) % images.length), delay);
    return () => window.clearInterval(timer);
  }, [images.length, index, project.slug]);

  if (!images.length) return <div className="flex h-full items-center justify-center text-xs uppercase text-super-red/50">Stills coming soon</div>;
  return images.map((src, i) => (
    <img key={src} src={src} alt={i === active ? project.title : ""} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000" style={{ opacity: i === active ? 1 : 0 }} loading="lazy" />
  ));
}

// Geo's 2.0 artboard: a red rule grid, category label in the left gutter, and
// the still and its title alternating sides row to row.
function Row({ project, index }) {
  const imageFirst = index % 2 === 0;

  const caption = (
    <div className={`px-4 py-5 md:px-8 ${imageFirst ? "md:text-left" : "md:text-right"}`}>
      <h3 className="text-xl font-bold leading-tight text-super-red md:text-2xl">
        {project.title}
        {project.year ? ` (${project.year})` : ""}
      </h3>
      {project.director && (
        <p className="mt-1 text-xs text-super-red/70 md:text-sm">dir. {project.director}</p>
      )}
    </div>
  );

  return (
    <div className="grid items-center md:grid-cols-2 md:border-b-2 md:border-super-red">
      <div className={`relative aspect-video overflow-hidden border-super-red md:border-r-2 ${imageFirst ? "md:order-1" : "md:order-2 md:border-l-2 md:border-r-0"}`}><ProjectStill project={project} index={index} /></div>
      <div className={imageFirst ? "md:order-2" : "md:order-1"}>{caption}</div>
    </div>
  );
}

export default function Projects() {
  return (
    <section className="px-6 py-16 md:px-10">
      <h1 className="sr-only">Projects</h1>

      {CATEGORIES.map((cat, catIndex) => {
        const items = projects.filter((p) => p.category === cat.id);
        if (!items.length) return null;

        return (
          <div
            key={cat.id}
            className={`md:grid md:grid-cols-[9rem_1fr] md:gap-8 ${catIndex === 0 ? "" : "mt-12"}`}
          >
            {/* Geo's own lettering, painted through its alpha as a mask so it
                takes the theme colour instead of being a flat red picture. */}
            <h2
              aria-label={cat.label.join(" ")}
              className="text-super-red md:sticky md:top-24 md:self-start"
            >
              {cat.mask ? (
                <span
                  aria-hidden="true"
                  className="block w-32 max-w-full md:w-[80%]"
                  style={{
                    aspectRatio: String(cat.ratio),
                    backgroundColor: "currentColor",
                    WebkitMaskImage: `url(${cat.mask})`,
                    maskImage: `url(${cat.mask})`,
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskSize: "100% 100%",
                    maskSize: "100% 100%",
                  }}
                />
              ) : (
                <span className="block text-2xl font-bold uppercase leading-[0.95] tracking-tight md:text-3xl">
                  {cat.label.join(" ")}
                </span>
              )}
            </h2>

            <div className="mt-4 space-y-7 md:mt-0 md:space-y-0 md:border-x-2 md:border-t-2 md:border-super-red">
              {items.map((p, i) =>
                p.pending ? (
                  <Row key={p.slug} project={p} index={i} />
                ) : (
                  <Link key={p.slug} to={`/projects/${p.slug}`} className="group block focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-super-red">
                    <Row project={p} index={i} />
                  </Link>
                ),
              )}
            </div>
          </div>
        );
      })}

      <div className="mt-24 overflow-hidden bg-cream py-8 font-sans" aria-hidden="true">
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} className="project-type-row w-max whitespace-nowrap text-[clamp(1rem,2.35vw,2.2rem)] font-bold uppercase leading-[1.32] text-super-red" style={{ "--base-space": "0.2em", animationDelay: `${i * -0.26}s` }}>
            CREATE SOMETHING SUPER! CREATE SOMETHING SUPER! CREATE SOMETHING SUPER! CREATE SOMETHING SUPER! CREATE SOMETHING SUPER!
          </div>
        ))}
      </div>
    </section>
  );
}
