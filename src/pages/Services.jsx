import { useRef, useState } from "react";
import { SERVICES, servicePhotos } from "../data/services";
import { contactEmail, contactLabel, socials } from "../data/site";

const positions = [
  "left-[3%] top-[6%] -rotate-6", "right-[5%] top-[4%] rotate-6",
  "left-[12%] top-[32%] rotate-3", "right-[8%] top-[30%] -rotate-6",
  "left-[3%] top-[62%] -rotate-3", "right-[13%] top-[60%] rotate-6",
  "left-[26%] bottom-[3%] rotate-3", "right-[27%] bottom-[4%] -rotate-3",
];

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Project inquiry");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  function compose(event) {
    event.preventDefault();
    const body = `${message}\n\nFrom: ${name}\nReply to: ${email}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice("Your email app should open with a draft. Please send it there to complete your inquiry.");
  }

  return (
    <section className="mx-auto max-w-2xl px-6 pb-24 pt-16 md:pt-28" aria-labelledby="contact-title">
      <h2 id="contact-title" className="text-center text-5xl font-black uppercase leading-none text-super-red md:text-7xl">Contact us</h2>
      <p className="mt-5 text-center text-sm text-ink/60">{contactLabel}</p>
      {!contactEmail && (
        <p className="mt-8 border-l-2 border-super-red pl-4 text-sm text-ink/70" role="status">
          The form is being connected. You can reach us through the links below in the meantime.
        </p>
      )}
      <form onSubmit={compose} className="mt-10">
        <fieldset disabled={!contactEmail} className="space-y-5 disabled:opacity-60">
        <label className="block text-xs font-bold uppercase text-super-red">Full name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-2 block w-full rounded-none border-b-2 border-super-red bg-transparent px-1 py-3 text-base font-normal normal-case text-ink outline-none focus-visible:bg-super-red/5" /></label>
        <label className="block text-xs font-bold uppercase text-super-red">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 block w-full rounded-none border-b-2 border-super-red bg-transparent px-1 py-3 text-base font-normal normal-case text-ink outline-none focus-visible:bg-super-red/5" /></label>
        <label className="block text-xs font-bold uppercase text-super-red">Subject<select value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-2 block w-full rounded-none border-b-2 border-super-red bg-cream px-1 py-3 text-base font-normal normal-case text-ink outline-none"><option>Project inquiry</option><option>Creative development</option><option>Line production</option><option>International co-production</option><option>Other</option></select></label>
        <label className="block text-xs font-bold uppercase text-super-red">Message<textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-2 block w-full rounded-none border-2 border-super-red bg-transparent p-3 text-base font-normal normal-case text-ink outline-none focus-visible:bg-super-red/5" /></label>
        <button type="submit" className="border-2 border-super-red bg-super-red px-8 py-3 text-sm font-bold uppercase text-paper transition-colors enabled:hover:bg-transparent enabled:hover:text-super-red disabled:cursor-not-allowed">{contactEmail ? "Open email draft" : "Send inquiry"}</button>
        </fieldset>
        {notice && <p role="status" className="text-sm text-ink/70">{notice}</p>}
      </form>
      {!contactEmail && <div className="mt-8 flex flex-wrap gap-3">
        {socials.filter((social) => social.label === "Facebook" || social.label === "Instagram").map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="border-2 border-super-red px-5 py-3 text-sm font-bold uppercase text-super-red transition-colors hover:bg-super-red hover:text-paper">Message on {social.label}</a>)}
      </div>}
    </section>
  );
}

export default function Services() {
  const touchStartX = useRef(null);
  const [touchShift, setTouchShift] = useState(0);

  return (
    <div>
      <section className="relative overflow-hidden border-b-2 border-super-red px-6 py-16 md:min-h-[55rem] md:px-10 md:py-28">
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          {servicePhotos.map((src, index) => <img key={src} src={src} alt="" className={`service-float absolute h-36 w-48 border-4 border-paper object-cover shadow-xl lg:h-44 lg:w-56 ${positions[index % positions.length]}`} style={{ animationDelay: `${index * -1.7}s` }} loading="lazy" />)}
        </div>
        <div className="relative z-10 mx-auto w-fit max-w-lg text-center">
          <h1 className="text-[clamp(3.5rem,8vw,7rem)] font-black uppercase leading-[0.9] tracking-[-0.08em] text-super-red">Super!<span className="mt-2 block text-[0.54em] tracking-[-0.04em]">Can do it all!</span></h1>
          <div className="mt-12 space-y-7 md:mt-20">
            {SERVICES.map((service) => <div key={service.id} id={service.id} className="scroll-mt-28"><h2 className="text-xl font-bold uppercase leading-tight text-super-red md:text-2xl">{service.title}</h2>{service.blurb && <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink/75 md:text-base">{service.blurb}</p>}</div>)}
          </div>
        </div>
        <div className="relative z-10 -mx-6 mt-12 flex snap-x gap-3 overflow-x-auto px-6 pb-5 pt-4 md:hidden" aria-label="Super! in action" onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchMove={(event) => { if (touchStartX.current === null) return; const delta = event.touches[0].clientX - touchStartX.current; setTouchShift(Math.max(-1, Math.min(1, delta / 80))); }} onTouchEnd={() => { touchStartX.current = null; setTouchShift(0); }}>
          {servicePhotos.map((src, index) => <img key={src} src={src} alt={`Super! production photo ${index + 1}`} className="aspect-square w-[65vw] max-w-72 shrink-0 snap-center object-cover transition-transform duration-150" style={{ transform: `translateY(${(index % 2 ? -1 : 1) * touchShift * 12}px) rotate(${(index % 2 ? 1 : -1) * touchShift * 3}deg)` }} loading="lazy" />)}
        </div>
      </section>
      <ContactForm />
    </div>
  );
}
