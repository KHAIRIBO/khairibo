import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import DigitalCV from "@/components/DigitalCV";
import NewsFeed from "@/components/NewsFeed";
import SiteHeader from "@/components/SiteHeader";
import { cv } from "@/data/cv";
import type { Project } from "@/lib/projects";
import "./portfolio.css";

const GITHUB = "https://github.com/KHAIRIBO";

const findProject = (title: string) => {
  const project = cv.projects.find((item) => item.title === title);
  if (!project || !("image" in project)) throw new Error(`Missing featured project: ${title}`);
  return project;
};

const evday = findProject("evday");
const marcha = findProject("MARCHA");

const services = [
  { title: "Websites", text: "Fast, responsive sites in Next.js and React that are easy to find on Google and easy to use." },
  { title: "Interfaces", text: "Clear layouts and small interactions, designed and built together so nothing gets lost in between." },
  { title: "AI features", text: "Assistants, prompt pipelines, and automated workflows wired into real products." },
  { title: "APIs and databases", text: "Back ends that handle accounts, files, and orders, plus the third-party services around them." },
];

export default function ModernPortfolio({ projects }: { projects: Project[] }) {
  return (
    <div className="kbo">
      <SiteHeader />

      <main>
        <section id="home" className="kbo-hero" aria-labelledby="hero-title">
          <div className="kbo-wrap">
            <div className="kbo-hero-stage">
              <h1 id="hero-title" className="kbo-name">
                <span>Khairi</span> <span>Bouzakher</span>
              </h1>
              <div className="kbo-badge">
                <Image
                  src="/photo/khairibo.png"
                  alt="Illustrated portrait of Khairi in a beanie and round glasses"
                  fill
                  priority
                  sizes="(max-width: 700px) 45vw, 30vw"
                />
              </div>
            </div>
            <div className="kbo-hero-foot">
              <p>
                Full stack developer in Tunisia. I build web and mobile apps, from the
                first screen to the database behind it.
              </p>
              <div className="kbo-actions">
                <a href="#work" className="kbo-button kbo-button-main">See my work</a>
                <a href="#contact" className="kbo-button kbo-button-line">Contact me</a>
              </div>
            </div>
          </div>
        </section>

        <div id="work">
          <section className="kbo-feature kbo-feature-evday" aria-labelledby="evday-title">
            <div className="kbo-wrap kbo-feature-grid">
              <div className="kbo-feature-copy">
                <h2 id="evday-title">{evday.title}</h2>
                <p>{evday.description}</p>
                <p className="kbo-tech">{evday.technologies.join(", ")}</p>
                <div className="kbo-actions">
                  <a href={evday.href} target="_blank" rel="noreferrer" className="kbo-button kbo-button-evday">Open evday</a>
                  <a href={`${GITHUB}/evday-app`} target="_blank" rel="noreferrer" className="kbo-link">View code</a>
                </div>
              </div>
              <div className="kbo-phones">
                {[
                  { src: "files", alt: "evday files screen" },
                  { src: "home", alt: "evday home screen with weather, quick actions, and storage" },
                  { src: "assistant", alt: "evday AI assistant screen" },
                ].map((shot) => (
                  <div className="kbo-phone" key={shot.src}>
                    <Image src={`/photo/work/evday-${shot.src}.webp`} alt={shot.alt} width={620} height={1342} sizes="(max-width: 900px) 40vw, 20vw" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="kbo-feature kbo-feature-marcha" aria-labelledby="marcha-title">
            <div className="kbo-wrap kbo-feature-grid">
              <div className="kbo-feature-copy">
                <h2 id="marcha-title">{marcha.title}</h2>
                <p>{marcha.description}</p>
                <p className="kbo-tech">{marcha.technologies.join(", ")}</p>
                <div className="kbo-actions">
                  <a href={marcha.href} target="_blank" rel="noreferrer" className="kbo-button kbo-button-marcha">Open MARCHA</a>
                  <a href={`${GITHUB}/MARCH-A`} target="_blank" rel="noreferrer" className="kbo-link">View code</a>
                </div>
              </div>
              <div className="kbo-store">
                <Image className="kbo-store-window" src="/photo/work/marcha-store.webp" alt="MARCHA store showing fresh vegetables with prices" width={1600} height={900} sizes="(max-width: 900px) 100vw, 65vw" />
                <div className="kbo-phone">
                  <Image src="/photo/work/marcha-pay.webp" alt="MARCHA payment confirmation on a phone" width={620} height={1342} sizes="(max-width: 900px) 30vw, 16vw" />
                </div>
              </div>
            </div>
          </section>

          {projects.length > 0 && (
            <section className="kbo-section" aria-labelledby="more-title">
              <div className="kbo-wrap">
                <div className="kbo-heading-row">
                  <h2 id="more-title">Oops, I built these too</h2>
                  <a href={`${GITHUB}?tab=repositories`} target="_blank" rel="noreferrer" className="kbo-link">All projects on GitHub</a>
                </div>
                <ul className="kbo-more">
                  {projects.map((project) => (
                    <li key={project.id}>
                      <div className="kbo-more-image">
                        {project.image ? (
                          // Pictures added in the admin are already resized.
                          <Image src={project.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized={project.image.startsWith("/api/")} />
                        ) : (
                          <div className="kbo-more-cover" aria-hidden="true">{project.title}</div>
                        )}
                      </div>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      {project.technologies.length > 0 && <p className="kbo-tech">{project.technologies.join(", ")}</p>}
                      <div className="kbo-actions">
                        {project.siteUrl && <a href={project.siteUrl} target="_blank" rel="noreferrer" className="kbo-link" aria-label={`Open site: ${project.title}`}>Open site</a>}
                        {project.codeUrl && <a href={project.codeUrl} target="_blank" rel="noreferrer" className="kbo-link" aria-label={`View code: ${project.title}`}>View code</a>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>

        <section id="about" className="kbo-section kbo-about" aria-labelledby="about-title">
          <div className="kbo-wrap kbo-split">
            <div>
              <h2 id="about-title">I learn by building things people can use</h2>
              <p className="kbo-lead">
                I study computer science at ISIMG in Gabès, with a focus on web development
                and robotics. I&apos;ve been building since 2022, and I like taking a project all
                the way: the design, the code, and the launch.
              </p>
            </div>
            <dl className="kbo-services">
              {services.map((service) => (
                <div key={service.title}>
                  <dt>{service.title}</dt>
                  <dd>{service.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <DigitalCV />
        <NewsFeed />

        <section id="contact" className="kbo-contact" aria-labelledby="contact-title">
          <div className="kbo-wrap kbo-split">
            <div>
              <h2 id="contact-title"><span>Have an idea?</span> <span>Let&apos;s make it real.</span></h2>
              <ul className="kbo-contact-links">
                <li><a href={`mailto:${cv.email}`}>{cv.email}</a></li>
                <li><a href={`tel:${cv.phone.replaceAll(" ", "")}`}>{cv.phone}</a></li>
                <li><a href={cv.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
                <li><a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a></li>
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="kbo-footer">
        <div className="kbo-wrap">
          <span>© {new Date().getFullYear()} {cv.name}</span>
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
