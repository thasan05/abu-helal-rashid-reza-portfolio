import Image from "next/image";
import type { ReactNode } from "react";
import type { SiteContent } from "@/content/types";
import { ContactForm } from "./ContactForm";
import { Menu } from "./Menu";
import { Name } from "./Name";
import { ShiftSwitch } from "./ShiftSwitch";
import { Skyline } from "./Skyline";

const NAV: [string, string][] = [["buildings", "Buildings"], ["about", "About"], ["career", "Career"], ["community", "Mentoring"], ["contact", "Contact"]];

const external = (href: string) => (/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});
const Out = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => (
  <a href={href} className={className} {...external(href)}>{children}</a>
);
const Photo = ({ src, alt, sizes, eager }: { src: string; alt: string; sizes: string; eager?: boolean }) => (
  // Uploaded photos are already resized and are served from /media with a permanent cache.
  <Image src={src} alt={alt} width={1600} height={1067} sizes={sizes} preload={eager} unoptimized={src.startsWith("/media/")} />
);

export function Site({ content: c }: { content: SiteContent }) {
  const { identity: id } = c;
  const name = `${id.firstLine} ${id.secondLine}`;
  const visible = c.layout.sections.filter((s) => s.visible).map((s) => s.key);

  const sections: Record<string, ReactNode> = {
    buildings: c.buildings.items.length > 0 && (
      <section id="buildings" className="buildings">
        <div className="wrap buildings-intro"><h2>{c.buildings.heading}</h2><p>{c.buildings.text}</p></div>
        <Skyline items={c.buildings.items} />
      </section>
    ),
    about: (
      <section id="about" className="about">
        <div className="about-photo"><Photo src={c.about.photo} alt={c.about.photoAlt} sizes="(max-width: 860px) 100vw, 55vw" /></div>
        <div className="about-text"><h2>{c.about.heading}</h2>{c.about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
      </section>
    ),
    work: (
      <section id="work" className="work wrap">
        <h2>{c.work.heading}</h2>
        <div className="work-items">
          {c.work.items.map((w, i) => (
            <article key={i}><div className="work-photo"><Photo src={w.photo} alt={w.photoAlt} sizes="(max-width: 860px) 90vw, 32vw" /></div><h3>{w.title}</h3><p>{w.text}</p></article>
          ))}
        </div>
      </section>
    ),
    career: (
      <section id="career" className="career wrap">
        <h2>{c.career.heading}</h2>
        <ol>
          {c.career.roles.map((r, i) => (
            <li key={i}><p className="years">{r.years}</p><h3>{r.company}</h3><div><p className="job">{r.title}</p><p>{r.summary}</p></div></li>
          ))}
        </ol>
      </section>
    ),
    register: (
      <section id="register" className="register">
        <div className="wrap">
          <div className="register-intro"><h2>{c.register.heading}</h2>{c.register.text && <p>{c.register.text}</p>}</div>
          <div className="register-groups">
            {c.register.groups.map((g, i) => <div key={i}><h3>{g.client}</h3><ul>{g.projects.map((p) => <li key={p}>{p}</li>)}</ul></div>)}
          </div>
        </div>
      </section>
    ),
    people: (
      <section id="people" className="people wrap">
        <h2>{c.people.heading}</h2>
        <div><p>{c.people.text}</p><Out href={c.people.link} className="arrow">{c.people.linkLabel}</Out></div>
      </section>
    ),
    community: (
      <section id="community" className="community">
        <div className="wrap community-intro"><h2>{c.community.heading}</h2><p>{c.community.text}</p></div>
        {c.community.photos.length > 0 && (
          <div className="strip" role="region" aria-label="Event photos" tabIndex={0}>
            {c.community.photos.map((p, i) => <figure key={i}><Photo src={p.photo} alt={p.alt} sizes="(max-width: 860px) 80vw, 520px" /><figcaption>{p.caption}</figcaption></figure>)}
          </div>
        )}
      </section>
    ),
    credentials: (
      <section id="credentials" className="credentials wrap">
        <h2>{c.credentials.heading}</h2>
        <ul className="degrees">
          {[...c.credentials.education, ...c.credentials.awards].map((q, i) => <li key={i}><h3>{q.title}</h3><p>{q.place}</p><p className="years">{q.years}</p></li>)}
        </ul>
        {c.credentials.memberships.length > 0 && <div className="memberships"><h3>Member of</h3><ul>{c.credentials.memberships.map((m) => <li key={m}>{m}</li>)}</ul></div>}
      </section>
    ),
    beyond: (
      <section id="beyond" className="beyond wrap">
        <div><h2>{c.beyond.heading}</h2><p>{c.beyond.text}</p></div>
        <Photo src={c.beyond.photo} alt={c.beyond.photoAlt} sizes="(max-width: 860px) 100vw, 50vw" />
      </section>
    ),
    contact: (
      <section id="contact" className="contact">
        <div className="wrap">
          <h2>{c.contact.heading}</h2>
          <div className="contact-text">
            <p>{c.contact.text}</p>
            <ul>
              {id.email && <li><a href={`mailto:${id.email}`} className="arrow">{id.email}</a></li>}
              <li><Out href={id.linkedin} className="arrow">LinkedIn</Out></li>
            </ul>
          </div>
          <ContactForm thanks={c.contact.thanks} />
        </div>
      </section>
    ),
  };

  return (
    <div className="site" data-accent={c.layout.accent}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top wrap">
        <a href="#top" className="wordmark">{name}</a>
        <Menu links={NAV.filter(([k]) => visible.includes(k) && sections[k]).map(([k, label]) => ({ href: `#${k}`, label }))} />
        <ShiftSwitch />
      </header>
      <main id="main">
        <section id="top" className="hero wrap">
          <h1><span className="hidden">{name}</span><Name lines={[id.firstLine, id.secondLine]} /></h1>
          <div className="hero-portrait"><Image src={c.hero.portrait} alt={c.hero.portraitAlt} width={881} height={1632} sizes="(max-width: 860px) 70vw, 36vw" preload unoptimized={c.hero.portrait.startsWith("/media/")} /></div>
          <div className="hero-text">
            <p className="statement">{c.hero.statement}</p>
            <p className="support">{c.hero.text}</p>
            <p className="actions"><Out href={c.hero.primaryLink} className="button">{c.hero.primaryLabel}</Out><Out href={c.hero.secondaryLink} className="arrow">{c.hero.secondaryLabel}</Out></p>
          </div>
        </section>
        {visible.map((key) => <div key={key} className="slot">{sections[key]}</div>)}
      </main>
      <footer className="foot wrap">
        <p>{name}, {id.role}, {id.company}. {id.location}.</p>
        <a href="#top">Back to top</a>
      </footer>
    </div>
  );
}
