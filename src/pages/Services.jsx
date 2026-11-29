import { useRef, useState } from "react";
import { SERVICES, servicePhotos } from "../data/services";
import { contactEmail, contactLabel, socials } from "../data/site";

const placements = [
  "left-[8%] top-[3%]", "right-[9%] top-[8%]", "left-[-3%] top-[29%]",
  "right-[-2%] top-[36%]", "left-[-2%] top-[55%]", "right-[-2%] top-[61%]",
  "left-[3%] top-[79%]", "right-[5%] top-[86%]",
];

const lettering = ["services-creative.png", "services-line.png", "services-international.png"];

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [notice, setNotice] = useState("");

  function compose(event) {
    event.preventDefault();
    const body = `${message}\n\nFrom: ${name}\nReply to: ${email}${attachment ? `\nAttachment to add: ${attachment.name}` : ""}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice(attachment ? "Your email app should open a draft. Please attach the selected file there, then send it." : "Your email app should open a draft. Please send it there to finish your inquiry.");
  }

  const field = "mt-1 block w-full rounded-none border border-super-red bg-transparent px-3 py-2.5 text-base font-normal normal-case text-ink outline-none focus-visible:ring-2 focus-visible:ring-super-red";

  return <section className="relative z-10 mx-auto w-full max-w-[700px] px-6 pb-32 pt-12 md:px-0" aria-labelledby="contact-title">
    <h2 id="contact-title" className="text-center text-4xl font-bold uppercase tracking-tight text-super-red md:text-5xl">Contact us</h2>
    <p className="mt-3 text-center text-sm text-ink/70">{contactLabel}</p>
    {!contactEmail && <p role="status" className="mx-auto mt-6 max-w-md text-center text-xs text-ink/65">The inquiry form will open when Super! confirms its contact address. You can reach the team through the links below.</p>}
    <form onSubmit={compose} className="mt-10">
      <fieldset disabled={!contactEmail} className="space-y-4 disabled:opacity-60">
        <label className="block text-xs uppercase text-super-red">Full name<input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={field} /></label>
        <label className="block text-xs uppercase text-super-red">E-mail<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={field} /></label>
        <label className="block text-xs uppercase text-super-red">Subject<input required value={subject} onChange={(event) => setSubject(event.target.value)} className={field} /></label>
        <label className="block text-xs uppercase text-super-red">Message<textarea required rows={6} value={message} onChange={(event) => setMessage(event.target.value)} className={field} /></label>
        <div className="flex items-center justify-between gap-4">
          <label className={`min-w-36 border border-super-red px-5 py-3 text-center text-xs uppercase text-super-red ${contactEmail ? "cursor-pointer hover:bg-super-red hover:text-paper" : "cursor-not-allowed"}`}>Attach file<input type="file" className="sr-only" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} /></label>
          <button type="submit" className="min-w-36 border border-super-red px-7 py-3 text-xs uppercase text-super-red enabled:hover:bg-super-red enabled:hover:text-paper disabled:cursor-not-allowed">Send</button>
        </div>
        {attachment && <p className="text-xs text-ink/70">{attachment.name}. Please attach this file in your email app when the draft opens.</p>}
      </fieldset>
    </form>
    {notice && <p role="status" className="mt-4 text-center text-xs text-ink/70">{notice}</p>}
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      {socials.filter((item) => item.label === "Facebook" || item.label === "Instagram").map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="text-xs font-bold uppercase text-super-red underline underline-offset-4">{item.label}</a>)}
    </div>
  </section>;
}

export default function Services() {
  const touchStart = useRef(null);
  const [shift, setShift] = useState(0);
  return <main className="overflow-hidden">
    <section className="relative mx-auto max-w-[1500px] px-4 pt-32 md:pt-48" onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchMove={(event) => { if (touchStart.current === null) return; setShift(Math.max(-30, Math.min(30, (event.touches[0].clientX - touchStart.current) * 0.2))); }} onTouchEnd={() => { touchStart.current = null; setShift(0); }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[980px] md:h-[1550px]" aria-hidden="true">
        {servicePhotos.map((src, index) => <img key={src} src={src} alt="" className={`service-float absolute h-18 w-14 border-0 object-cover ring-0 md:h-40 md:w-32 ${placements[index % placements.length]}`} style={{ "--travel": index % 2 ? "max(-40vw, -500px)" : "min(40vw, 500px)", animationDelay: `${index * -2.7}s`, animationDuration: `${16 + index % 3 * 3}s`, translate: `${index % 2 ? -shift : shift}px 0` }} loading="lazy" />)}
      </div>
      <div className="relative z-10 mx-auto w-[min(65%,600px)] text-center">
        <h1 className="sr-only">Super! can do it all</h1>
        <img src="/images/new-content/services-super.png" alt="" className="block w-full" />
        <img src="/images/new-content/services-can-do.png" alt="" className="-mt-[2%] block w-full" />
      </div>
      <div className="relative z-10 mx-auto mt-2 flex max-w-[520px] flex-col items-center text-center">
        <span className="block h-24 w-px bg-super-red md:h-32" aria-hidden="true" />
        {SERVICES.map((service, index) => <div key={service.id} id={service.id} className="flex scroll-mt-24 flex-col items-center">
          <h2 className="sr-only">{service.title}</h2>
          <img src={`/images/new-content/${lettering[index]}`} alt="" className="my-5 w-[min(60vw,280px)]" />
          {service.blurb && <p className="mt-2 max-w-[22rem] px-3 text-xs leading-relaxed text-ink/70 md:text-sm">{service.blurb}</p>}
          <span className="block h-28 w-px bg-super-red md:h-40" aria-hidden="true" />
        </div>)}
        <span className="block h-24 w-px bg-super-red md:h-44" aria-hidden="true" />
      </div>
      <ContactForm />
    </section>
  </main>;
}
