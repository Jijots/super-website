import { useEffect, useState } from "react";
import NewsCarousel from "../components/NewsCarousel";
import { news } from "../data/news";
import { publications, socials } from "../data/site";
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
  return <>
    <img src={images[active]} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
    <img src={images[active]} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[350ms]" style={{ transform: turning ? "rotateY(90deg)" : "rotateY(0deg)" }} loading="lazy" />
  </>;
}

function NewsGridCard({ article, index }) {
  const hasPhoto = Boolean(filmBySlug[article.project]?.cover);
  const imageCard = hasPhoto && index % 2 === 1;
  return (
    <a href={article.url} target="_blank" rel="noreferrer" aria-label={`${article.title}, ${article.publication}`} className={`group relative flex aspect-square min-h-0 flex-col overflow-hidden border-r border-b border-super-red/70 transition-colors focus-visible:outline-4 focus-visible:outline-super-red ${imageCard ? "bg-ink" : "p-4 hover:bg-super-red/10 xl:p-6"}`}>
      {imageCard ? <><NewsPhoto article={article} index={index} /><span className="absolute bottom-3 right-3 bg-super-red px-2 py-1 text-[10px] font-bold uppercase text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Read article ↗</span></> : <>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-super-red dark:text-cream">{article.publication} / {new Date(article.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
        <h2 className="mt-3 text-[clamp(0.95rem,1.5vw,1.5rem)] font-black uppercase leading-[1.08] tracking-tight text-super-red">{article.title}</h2>
        {article.summary && <p className="mt-3 line-clamp-4 text-[clamp(0.7rem,1vw,0.875rem)] leading-snug text-super-red/85 dark:text-cream/85">{article.summary}</p>}
        <span className="mt-auto pt-4 text-[10px] font-bold uppercase tracking-widest text-super-red dark:text-cream">Read article ↗</span>
      </>}
    </a>
  );
}

export default function News() {
  return (
    <section className="py-16 md:py-0">
      <h1 className="px-6 text-5xl font-bold uppercase tracking-tight text-super-red md:sr-only">
        News
      </h1>

      <div className="mt-10 md:hidden">
        <NewsCarousel items={news} />
      </div>

      <div className="hidden bg-ink px-8 pb-20 pt-16 md:block xl:px-16">
        <div className="mb-8 flex items-start justify-between">
          <h2 className="font-display text-7xl leading-none text-super-red xl:text-9xl">NEWS</h2>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 pt-2 text-[10px] font-bold uppercase tracking-[0.15em] text-super-red dark:text-cream">
            <span>Follow us</span>
            {socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 transition-opacity hover:opacity-60">{social.label}</a>)}
          </div>
        </div>
        <div className="grid grid-cols-3 border-l border-t border-super-red/70">
        {news.map((article, index) => <NewsGridCard key={article.url} article={article} index={index} />)}
        </div>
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
