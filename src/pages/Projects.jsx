import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, projects } from "../data/projects";

const spiralPath = Array.from({ length: 601 }, (_, i) => {
  const angle = (i / 600) * Math.PI * 12;
  const radius = 345 - 8.2 * angle;
  const x = 500 + radius * Math.cos(angle);
  const y = 380 + radius * Math.sin(angle);
  return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
}).join(" ");

function ProjectsSpiral() {
  return (
    <div
      className="projects-spiral relative mt-24 aspect-[4/5] overflow-hidden bg-black md:aspect-[16/9]"
      role="img"
      aria-label="Create something Super! in a rotating text spiral"
    >
      <svg className="projects-spiral-art h-full w-full" viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><path id="projects-spiral-path" d={spiralPath} /></defs>
        <text className="font-sans text-[46px] font-bold uppercase" letterSpacing="2">
          <textPath href="#projects-spiral-path">
            {Array.from({ length: 24 }, (_, i) => (
              <tspan key={i} fill={i % 3 === 0 ? "var(--color-super-red)" : "var(--color-paper)"}>
                CREATE SOMETHING SUPER! ·
              </tspan>
            ))}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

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

      <ProjectsSpiral />
    </section>
  );
}
