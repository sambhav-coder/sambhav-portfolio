import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import p from '@src/constants/profile';
import Preview from './Preview';

function IntroFilm() {
  const [play, setPlay] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className="film">
      {failed && <p role="status">The video could not load. You can read the introduction below.</p>}
      {p.video &&
        !failed &&
        (play ? (
          <video onError={() => setFailed(true)} controls playsInline autoPlay preload="none" poster="/media/intro.webp" src={p.video}>
            <track kind="captions" src={p.captions || undefined} srcLang="en" label="English" />
          </video>
        ) : (
          <button type="button" className="play" onClick={() => setPlay(true)}>
            <Image src="/media/intro.webp" width={1280} height={720} alt="" />
            <span>▶ Play introduction</span>
          </button>
        ))}
      <details>
        <summary>Read my one-minute introduction</summary>
        <p>{p.script}</p>
      </details>
    </div>
  );
}
export function About() {
  return (
    <section id="about" data-nav="About" className="editorial-section" data-theme="light">
      <div className="container bio">
        <figure>
          <Image src={p.portrait} width={900} height={1200} sizes="(max-width:800px) 90vw, 38vw" alt="Sambhav Yadav in a black jacket and round glasses" />
          <figcaption>
            Sambhav Yadav <span>ADGIPS / CSE</span>
          </figcaption>
        </figure>
        <div>
          <small className="eyebrow">01 / About me</small>
          <h2 className="section-heading">
            Curious about <em>how things work.</em>
          </h2>
          <p>
            I’m Sambhav, a computer science student at ADGIPS. I enjoy the moment a complicated problem starts to make sense on paper. I use Java to practice algorithms. My projects range from
            organizing digital evidence in Cyber Sakhi to helping people explore a simulated oil well in Petro Forge.
          </p>
          <p>Outside class, I co-founded Campus Ninja and lead the Emerging Tech Department at GDG on Campus. I’m currently learning how to build mobile apps with Flutter and Dart.</p>
          <IntroFilm />
        </div>
      </div>
    </section>
  );
}
export function Education() {
  return (
    <section className="editorial-section academic" data-theme="light">
      <div className="container columns">
        <div>
          <small className="eyebrow">02 / Education</small>
          <h2 className="section-heading">
            Academic <em>record.</em>
          </h2>
          <h3>{p.degree}</h3>
          <p>
            {p.school}, {p.location}
            <br />
            Affiliated with {p.university}
            <br />
            {p.years} · Expected graduation in 2028
          </p>
        </div>
        <div className="numbers">
          {[
            [p.cgpa, 'Overall CGPA'],
            [p.sgpa, 'Previous semester SGPA'],
          ].map(([value, label]) => (
            <div key={label}>
              <strong>
                {value.split('/')[0]}
                <span>/10</span>
              </strong>
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Skills() {
  return (
    <section className="editorial-section skills">
      <div className="container columns">
        <div>
          <small className="eyebrow">03 / Skills</small>
          <h2 className="section-heading">
            What I <em>practice.</em>
          </h2>
        </div>
        <dl>
          {p.skills.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
export function ProjectLinks({ item }) {
  return (
    <div className="buttons">
      {p.leadership
        .filter((row) => row.url === item.url)
        .map((row) => (
          <a key={row.linkedin} className="ui-button outline" href={row.linkedin}>
            LinkedIn ↗
          </a>
        ))}
      {item.repo && (
        <a className="ui-button outline" href={item.repo}>
          GitHub ↗
        </a>
      )}
      <a className="ui-button" href={item.url}>
        {item.repo ? 'Visit demo' : 'Visit Campus Ninja'} ↗
      </a>
    </div>
  );
}
export function Work() {
  return (
    <section className="editorial-section work" id="work" tabIndex={-1} data-nav="Work">
      <div className="container">
        <small className="eyebrow">05 / Projects</small>
        <h2 className="section-heading">
          Selected <em>work.</em>
        </h2>
        {p.projects.map((item, i) => (
          <article key={item.id} className="project">
            <Preview item={item} />
            <div>
              <small className="eyebrow">
                0{i + 1} / {item.field}
              </small>
              <h3>
                <Link className="cardTarget" href={`/projects/${item.id}`}>
                  {item.title} ↗
                </Link>
              </h3>
              <p>{item.summary}</p>
              <details className="context">
                <summary>Problem and my contribution</summary>
                <p>{item.problem}</p>
                <p>{item.contribution}</p>
              </details>
              <div className="tags">
                {[item.status, ...item.stack].map((tag) => (
                  <span className="badge" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <Link className="textLink" href={`/projects/${item.id}`}>
                Read project overview →
              </Link>
              <ProjectLinks item={item} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Journey() {
  return (
    <div id="journey" data-nav="Journey" data-theme="light">
      <section className="editorial-section">
        <div className="container columns">
          <div>
            <small className="eyebrow">06 / Community</small>
            <h2 className="section-heading">
              Beyond <em>the code.</em>
            </h2>
            <p>
              My Java coursework led me to think more carefully about algorithms and system design. Alongside projects like Cyber Sakhi and Petro Forge, I’ve found a place in two student communities.
              My next focus is mobile development.
            </p>
            <article className="role">
              <small>Certificate of completion</small>
              <h4>{p.certification.title}</h4>
              <p>
                {p.certification.issuer}
                <br />
                {p.certification.dates}
              </p>
            </article>
          </div>
          <div>
            <h3>Leadership &amp; Responsibility</h3>
            {p.leadership.map((row) => (
              <article className="role" key={row.name}>
                <small>{row.role}</small>
                <h4>{row.name}</h4>
                <p>{row.detail}</p>
                <div className="footlinks">
                  {row.url && <a href={row.url}>Website ↗</a>}
                  <a href={row.linkedin}>LinkedIn ↗</a>
                  {row.email && <a href={`mailto:${row.email}`}>{row.email}</a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="editorial-section academic">
        <div className="container columns">
          <div>
            <small className="eyebrow">07 / Hackathons &amp; Achievements</small>
            <h2 className="section-heading">
              Hackathon <em>rounds.</em>
            </h2>
          </div>
          <dl>
            {p.achievements.map(([name, result]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{result}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
