import { cv } from "@/data/cv";

const otherProjects = cv.projects.filter((project) => !("image" in project));

export default function DigitalCV() {
  return (
    <section id="cv" className="kbo-cv" aria-labelledby="cv-title">
      <div className="kbo-wrap kbo-split">
        <div className="kbo-cv-intro">
          <h2 id="cv-title">My CV</h2>
          <p>{cv.title}, open to joining a team. {cv.references}</p>
          <a href="/Khairi_Bouzakher_CV.pdf" download className="kbo-button kbo-button-yellow">Download CV (PDF)</a>
        </div>

        <div className="kbo-cv-rows">
          <section>
            <h3>Education</h3>
            <ul>
              {cv.education.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.institution}</span>
                  <span>{item.detail}</span>
                  <span>{item.period}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Skills</h3>
            <ul>
              {cv.skills.map((group) => (
                <li key={group.category}>
                  <strong>{group.category}</strong>
                  <span>{group.items.join(", ")}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Other projects</h3>
            <ul>
              {otherProjects.map((project) => (
                <li key={project.title}>
                  <strong>{project.title}</strong>
                  <span>{project.description}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Activities</h3>
            <ul>
              {cv.activities.map((activity) => (
                <li key={activity.title}>
                  <strong>{activity.title}</strong>
                  <span>{activity.detail}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>Languages</h3>
            <ul>
              {cv.languages.map((language) => (
                <li key={language.name}>
                  <strong>{language.name}</strong>
                  <span>{language.level}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
