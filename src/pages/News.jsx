import { useEffect, useState } from "react";
import NewsCarousel from "../components/NewsCarousel";
import { news } from "../data/news";
import { publications } from "../data/site";
import { projects } from "../data/projects";

const filmBySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));

function NewsPhoto({ article, index }) {
  const film = filmBySlug[article.project];
  const images = [...new Set([film?.cover, ...(film?.stills ?? [])].filter(Boolean))];
  const [active, setActive] = useState(0);
  const [turning, setTurning] = useState(false);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let swap;
    let finish;
    const timer = window.setInterval(() => {
      setTurning(true);
      swap = window.setTimeout(() => setActive((i) => (i + 1) % images.length), 350);
      finish = window.setTimeout(() => setTurning(false), 700);
    }, 4800 + index * 170);
    return () => { window.clearInterval(timer); window.clearTimeout(swap); window.clearTimeout(finish); };
  }, [images.length, index]);

  if (!images.length) return null;
  return <img src={images[active]} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[350ms]" style={{ transform: turning ? "rotateY(90deg)" : "rotateY(0deg)" }} loading="lazy" />;
}

function NewsGridCard({ article, index }) {
  const hasPhoto = Boolean(filmBySlug[article.project]?.cover);
  const imageCard = hasPhoto && index % 3 === 1;
  return (
    <a href={article.url} target="_blank" rel="noreferrer" className={`group relative flex min-h-72 flex-col overflow-hidden border border-super-red p-6 transition-colors hover:bg-super-red/5 ${imageCard ? "justify-end bg-ink" : ""}`}>
      {imageCard && <><NewsPhoto article={article} index={index} /><div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" /></>}
      <div className="relative z-10">
        <p className={`text-xs uppercase tracking-wide ${imageCard ? "text-paper/80" : "text-super-red/70"}`}>{article.publication} / {new Date(article.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
        <h2 className={`mt-3 text-xl font-bold leading-tight ${imageCard ? "text-paper" : "text-super-red"}`}>{article.title}</h2>
        {!imageCard && article.summary && <p className="mt-4 text-sm leading-relaxed text-ink/70">{article.summary}</p>}
        <span className={`mt-6 inline-block text-xs font-bold uppercase tracking-wide ${imageCard ? "text-paper" : "text-super-red"}`}>Read article →</span>
      </div>
    </a>
  );
}

export default function News() {
  return (
    <section className="py-16">
      <h1 className="px-6 text-5xl font-bold uppercase tracking-tight text-super-red md:px-10 md:text-7xl">
        News
      </h1>

      <div className="mt-10 md:hidden">
        <NewsCarousel items={news} />
      </div>

      <div className="mx-10 mt-10 hidden border-l border-t border-super-red md:grid md:grid-cols-2 xl:grid-cols-3">
        {news.map((article, index) => <NewsGridCard key={article.url} article={article} index={index} />)}
      </div>

      {/* Only shown once there are logos to show, so the page never carries an
          empty promise. Added through the site manager. */}
      {publications.length > 0 && (
        <div className="mt-20 px-6 md:px-10">
          <h2 className="text-center text-3xl font-bold uppercase tracking-tight text-super-red md:text-5xl">
            As Featured On
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {publications.map((p) => (
              <img
                key={p.name}
                src={p.logo}
                alt={p.name}
                title={p.name}
                className="h-8 w-auto opacity-60 transition-opacity hover:opacity-100 md:h-10"
                loading="lazy"
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
