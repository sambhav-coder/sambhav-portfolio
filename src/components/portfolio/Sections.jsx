import Image from 'next/image';
import { useState } from 'react';
import p from '@src/constants/profile';
import PixelPortrait from '../aceternity/PixelPortrait';
import PixelFigure from '../aceternity/PixelFigure';
import ProjectCarousel from '../aceternity/ProjectCarousel';
import SpotlightCard from '../aceternity/SpotlightCard';
import FloatingTag from '../aceternity/FloatingTag';
import { TextGenerateEffect } from '../aceternity/TextGenerateEffect';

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
        <PixelPortrait />
        <div>
          <small className="eyebrow">01 / About me</small>
          <TextGenerateEffect as="h2" className="section-heading">
            Curious about <em>how things work.</em>
          </TextGenerateEffect>
          <TextGenerateEffect as="p">
            I’m Sambhav, a computer science student at ADGIPS. I enjoy the moment a complicated problem starts to make sense on paper. I use Java to practice algorithms. My projects range from
            organizing digital evidence in Cyber Sakhi to helping people explore a simulated oil well in Petro Forge.
          </TextGenerateEffect>
          <TextGenerateEffect as="p">
            Outside class, I co-founded Campus Ninja and lead the Emerging Tech Department at GDG on Campus. I’m currently learning how to build mobile apps with Flutter and Dart.
          </TextGenerateEffect>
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
          <TextGenerateEffect as="h2" className="section-heading">
            Academic <em>record.</em>
          </TextGenerateEffect>
          <TextGenerateEffect as="h3">{p.degree}</TextGenerateEffect>
          <TextGenerateEffect as="p">
            {p.school}, {p.location}
            <br />
            Affiliated with {p.university}
            <br />
            {p.years} · Expected graduation in 2028
          </TextGenerateEffect>
          <div className="float-field" role="group" aria-label="Academic highlights">
            <FloatingTag rotate={-4} accent="34, 211, 238" duration={6.5} delay={1.2} dx="5px" dy="-10px" spin="1.5deg">
              <strong>Java</strong>
              <small>Course completed</small>
            </FloatingTag>
            <FloatingTag rotate={3} accent="244, 114, 182" duration={7.8} delay={0.4} dx="-6px" dy="-11px" spin="-1.5deg">
              <strong>Campus Ninja</strong>
              <small>Co-founder</small>
            </FloatingTag>
            <FloatingTag rotate={2} accent="139, 92, 246" duration={8.4} delay={2.1} dx="7px" dy="8px" spin="1deg">
              <strong>Flutter &amp; Dart</strong>
              <small>Currently learning</small>
            </FloatingTag>
            <FloatingTag rotate={-3} accent="34, 211, 238" duration={7.2} delay={3.4} dx="-5px" dy="9px" spin="-1deg">
              <strong>GDGC</strong>
              <small>Emerging Tech Lead</small>
            </FloatingTag>
          </div>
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
          <TextGenerateEffect as="h2" className="section-heading">
            What I <em>practice.</em>
          </TextGenerateEffect>
          <PixelFigure src="/media/sambhav-standing.webp?v=2" alt="Sambhav Yadav in a black suit and sunglasses" />
        </div>
        <dl>
          {p.skills.map(([label, value]) => (
            <SpotlightCard key={label}>
              <TextGenerateEffect as="dt">{label}</TextGenerateEffect>
              <TextGenerateEffect as="dd">{value}</TextGenerateEffect>
            </SpotlightCard>
          ))}
        </dl>
      </div>
    </section>
  );
}
export function Work() {
  return (
    <section className="editorial-section work" id="work" tabIndex={-1} data-nav="Work">
      <div className="container">
        <small className="eyebrow">05 / Projects</small>
        <TextGenerateEffect as="h2" className="section-heading">
          Selected <em>work.</em>
        </TextGenerateEffect>
        <ProjectCarousel items={p.projects} />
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
            <TextGenerateEffect as="h2" className="section-heading">
              Beyond <em>the code.</em>
            </TextGenerateEffect>
            <TextGenerateEffect as="p">
              My Java coursework led me to think more carefully about algorithms and system design. Alongside projects like Cyber Sakhi and Petro Forge, I’ve found a place in two student communities.
              My next focus is mobile development.
            </TextGenerateEffect>
            <article className="role">
              <small>Certificate of completion</small>
              <TextGenerateEffect as="h4">{p.certification.title}</TextGenerateEffect>
              <TextGenerateEffect as="p">
                {p.certification.issuer}
                <br />
                {p.certification.dates}
              </TextGenerateEffect>
            </article>
          </div>
          <div>
            <TextGenerateEffect as="h3">Leadership &amp; Responsibility</TextGenerateEffect>
            {p.leadership.map((row) => (
              <article className="role" key={row.name}>
                <small>{row.role}</small>
                <TextGenerateEffect as="h4">{row.name}</TextGenerateEffect>
                <TextGenerateEffect as="p">{row.detail}</TextGenerateEffect>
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
            <TextGenerateEffect as="h2" className="section-heading">
              Hackathon <em>rounds.</em>
            </TextGenerateEffect>
          </div>
          <dl>
            {p.achievements.map(([name, result]) => (
              <div key={name}>
                <TextGenerateEffect as="dt">{name}</TextGenerateEffect>
                <TextGenerateEffect as="dd">{result}</TextGenerateEffect>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
