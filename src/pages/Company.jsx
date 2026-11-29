import { useEffect, useRef, useState } from "react";
import { btsPhotos, collaborators, companyIntro, team } from "../data/team";

const PHOTO_MS = 3200;
const COLLAGE_MS = 3800;

const collageMoments = [
  { image: btsPhotos[0], top: "STORIES", bottom: "IN MOTION" },
  { image: btsPhotos[3], top: "MADE IN", bottom: "MANILA" },
];

function ChangingCollageContents({ active, mobile = false }) {
  return collageMoments.map((moment, index) => (
    <div
      key={moment.top}
      aria-hidden="true"
      className={`pointer-events-none absolute z-[13] overflow-hidden bg-black transition-opacity duration-700 ${mobile ? "inset-x-[11%] bottom-[8%] top-[10%]" : "left-[53%] top-[25%] h-[56%] w-[33%]"}`}
      style={{ opacity: active === index + 1 ? 1 : 0 }}
    >
      <img src={moment.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />
      <p className={`absolute inset-x-3 bottom-[10%] text-center font-display font-black uppercase leading-[0.85] text-paper ${mobile ? "text-[clamp(1.3rem,8vw,2rem)]" : "text-[clamp(1.5rem,3.2vw,4rem)]"}`}>
        {moment.top}<br /><span className="text-super-red">{moment.bottom}</span>
      </p>
    </div>
  ));
}

// The card stays put in the grid: photos cross-fade on the front, and clicking
// turns it over in place to show the bio. Geo did not want this taking over
// the whole screen.
function TeamCard({ member }) {
  const photos = member.photos ?? [];
  const [flipped, setFlipped] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Hold the photo while the bio is being read.
    if (flipped || paused || photos.length < 2) return;
    const id = setInterval(() => setPhoto((p) => (p + 1) % photos.length), PHOTO_MS);
    return () => clearInterval(id);
  }, [flipped, paused, photos.length]);

  return (
    <div className="[perspective:1600px]">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-expanded={flipped}
        aria-label={`${flipped ? "Hide" : "Read"} bio for ${member.name}`}
        className="group relative block h-[36rem] w-full text-left transition-transform duration-700 [transform-style:preserve-3d]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* front: the photos */}
        <div className="absolute inset-0 overflow-hidden bg-ink ring-2 ring-super-red [backface-visibility:hidden]">
          {photos.length ? (
            photos.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={i === 0 ? member.name : ""}
                aria-hidden={i !== 0}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${member.slug === "carl-joseph-papa" ? "object-top" : ""}`}
                style={{ opacity: i === photo ? 1 : 0 }}
                loading={i === 0 ? "eager" : "lazy"}
              />
            ))
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm uppercase tracking-wide text-super-red/50">
              Photo coming soon
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-5 pt-20">
            <p className="text-2xl font-bold text-paper">{member.name}</p>
            <p className="mt-1 text-xs uppercase tracking-wide text-paper/70">{member.role}</p>
            <span className="mt-4 inline-block bg-super-red px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-paper transition-transform group-hover:-translate-y-0.5">
              Tap to read bio →
            </span>
          </div>
        </div>

        {/* back: the bio */}
        <div className="bio-face absolute inset-0 overflow-y-auto bg-super-red p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="text-lg font-bold text-paper">{member.name}</p>
          <p className="mt-1 text-xs uppercase tracking-wide text-paper/70">{member.role}</p>
          <div className="mt-3 space-y-2.5 text-[0.8125rem] leading-[1.55] text-paper/90">
            {member.bio.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
          </div>
          <span className="mt-5 inline-block text-xs font-bold uppercase tracking-wide text-paper/70">
            ← Tap to go back
          </span>
        </div>
      </button>
    </div>
  );
}

function OnSetArc({ photos }) {
  const stageRef = useRef(null);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(-1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !photos.length) return;
    const cards = [...stage.querySelectorAll(".arc-card")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let last = 0;
    let elapsed = 0;

    function draw(now) {
      if (last && !pausedRef.current) elapsed += Math.min(now - last, 50);
      last = now;
      const width = stage.clientWidth;
      const mobile = width < 640;
      const cardWidth = mobile ? 100 : 184;
      const radiusX = Math.max(0, (width - cardWidth) / 2 - (mobile ? 8 : 24));
      const centerY = mobile ? 155 : 230;
      const rise = mobile ? 66 : 132;

      cards.forEach((card, index) => {
        // Each photo travels across the upper half of an ellipse. It fades at
        // both edges, where it wraps around to begin the next pass.
        const phase = ((index / cards.length) + elapsed / 36000) % 1;
        const angle = phase * Math.PI;
        const depth = Math.sin(angle);
        const x = width / 2 + Math.cos(angle) * radiusX;
        const y = centerY - depth * rise;
        card.style.left = `${x}px`;
        card.style.top = `${y}px`;
        card.style.opacity = String(Math.min(1, depth * 2.4));
        card.style.zIndex = String(hoveredRef.current === index ? 100 : Math.round(depth * 20));
        card.style.transform = `translate(-50%, -50%) rotate(${(0.5 - phase) * 26}deg)`;
      });
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    }

    draw(0);
    return () => window.cancelAnimationFrame(frame);
  }, [photos]);

  return (
    <div className="mt-24 overflow-hidden px-2 py-10 md:px-10" aria-label="On set at Super!">
      <div ref={stageRef} className="relative mx-auto h-64 max-w-6xl md:h-[25rem]">
        {photos.map((src, index) => (
          <div key={src} className="arc-card absolute w-25 md:w-46" onMouseEnter={() => { pausedRef.current = true; hoveredRef.current = index; }} onMouseLeave={() => { pausedRef.current = false; hoveredRef.current = -1; }}>
            <img src={src} alt={`Super! on set ${index + 1}`} className="arc-photo aspect-square w-full object-cover shadow-lg" loading="lazy" />
          </div>
        ))}
        <p className="absolute inset-x-0 bottom-0 text-center font-sans text-sm font-bold uppercase tracking-[0.22em] text-super-red md:text-xl">Behind the scenes</p>
      </div>
    </div>
  );
}

export default function Company() {
  const [collageMoment, setCollageMoment] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setCollageMoment((moment) => (moment + 1) % 3), COLLAGE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="py-16">
      <div className="company-collage relative mx-auto hidden aspect-[1920/1018] w-full max-w-[1600px] overflow-hidden md:block" aria-label="Create something Super! collage">
        <img src={btsPhotos[2]} alt="" className="absolute left-[55%] top-[16%] h-[31%] w-[15%] rotate-[-9deg] object-cover shadow-lg" style={{ zIndex: 5 }} />
        <img src={btsPhotos[4]} alt="" className="absolute left-[73%] top-[47%] h-[30%] w-[15%] rotate-[8deg] object-cover shadow-lg" style={{ zIndex: 9 }} />
        {Array.from({ length: 6 }, (_, index) => (
          <img key={index} src={`/images/new-content/company-layer-${index}.png`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700" style={{ zIndex: index * 2 + 2, opacity: index === 5 && collageMoment !== 0 ? 0 : 1 }} />
        ))}
        <ChangingCollageContents active={collageMoment} />
      </div>
      <div className="mx-auto max-w-sm px-5 md:hidden" aria-label="Create something Super! collage">
        <img src="/images/new-content/company-create-mobile.png" alt="Create something" className="mx-auto mt-3 w-full" />
        <div className="relative mt-2 h-64 overflow-hidden">
          <img src={btsPhotos[2]} alt="" className="absolute left-[20%] top-[8%] z-[5] h-28 w-24 -rotate-6 object-cover" />
          <img src={btsPhotos[4]} alt="" className="absolute right-[14%] bottom-[4%] z-[9] h-28 w-24 rotate-6 object-cover" />
          {Array.from({ length: 6 }, (_, index) => index > 0 && <img key={index} src={`/images/new-content/company-layer-${index}.png`} alt="" aria-hidden="true" className="absolute left-[-100%] top-[-2rem] w-[200%] max-w-none transition-opacity duration-700" style={{ zIndex: index * 2 + 2, opacity: index === 5 && collageMoment !== 0 ? 0 : 1 }} />)}
          <ChangingCollageContents active={collageMoment} mobile />
          <span aria-hidden="true" className="pointer-events-none absolute left-[2%] top-[33%] z-[14] font-mono text-5xl font-bold text-super-red">(</span>
          <span aria-hidden="true" className="pointer-events-none absolute right-[2%] top-[33%] z-[14] font-mono text-5xl font-bold text-super-red">)</span>
        </div>
      </div>

      <h1 className="mt-16 max-w-4xl px-6 text-4xl font-bold uppercase leading-[1.05] tracking-tight text-super-red md:px-10 md:text-6xl">
        {companyIntro}
      </h1>

      <h2 className="mt-20 px-6 text-3xl font-bold uppercase tracking-tight text-super-red md:px-10 md:text-5xl">
        Our Team
      </h2>
      <div className="mt-8 grid gap-6 px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
        {team.map((m) => (
          <TeamCard key={m.slug} member={m} />
        ))}
      </div>

      <h2 className="mt-20 px-6 text-3xl font-bold uppercase tracking-tight text-super-red md:px-10 md:text-5xl">
        Collaborators
      </h2>
      {/* Geo asked for these to behave like his own card: tap to flip to the bio. */}
      {collaborators.length > 0 ? (
        <div className="mt-8 grid gap-6 px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-3">
          {collaborators.map((c) => (
            <TeamCard key={c.slug} member={c} />
          ))}
        </div>
      ) : (
        <p className="mt-4 px-6 text-sm uppercase tracking-wide text-ink/40 md:px-10">
          Collaborator list coming soon
        </p>
      )}

      <OnSetArc photos={btsPhotos} />
    </section>
  );
}
