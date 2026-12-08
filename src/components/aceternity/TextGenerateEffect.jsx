'use client';

import { Children, Fragment, isValidElement, useEffect } from 'react';
import { motion, stagger, useAnimate } from 'framer-motion';
import styles from './TextGenerateEffect.module.scss';

// Aceternity Text Generate Effect, adapted to this JavaScript + SCSS project.
// The source's Tailwind utilities become an SCSS module and `motion/react`
// becomes the installed framer-motion package. Differences from the source:
//
// - `children` is supported alongside `words` so headings keep their inline
//   <em> gradient styling and <br /> line breaks (the source only accepts a
//   plain string, which would destroy this site's typography).
// - The reveal starts when the text scrolls into view. The source animates on
//   mount, which is fine for its single above-the-fold demo, but site-wide the
//   paragraphs would animate unseen before the reader arrived.
// - prefers-reduced-motion jumps straight to the final state (the source has
//   no reduced-motion handling; this project requires it).
// - `as` renders the effect directly as the target element (h1, p, dt…) so
//   existing CSS selectors and the gsap scroll reveal keep matching.

const isSpace = (token) => /^\s+$/.test(token);

const toUnits = (node, prefix = 'u') => {
  const units = [];
  Children.toArray(node).forEach((child, index) => {
    const key = `${prefix}${index}`;
    if (typeof child === 'string') {
      child.split(/(\s+)/).forEach((token, i) => {
        if (!token) return;
        units.push(isSpace(token) ? { kind: 'space', key: `${key}-${i}` } : { kind: 'word', text: token, key: `${key}-${i}` });
      });
    } else if (isValidElement(child)) {
      // A <br /> inside an animated inline-block would break the line only
      // inside its own box, so breaks stay in the normal inline flow.
      units.push(child.type === 'br' ? { kind: 'break', node: child, key: `${key}-b` } : { kind: 'element', node: child, key: `${key}-e` });
    }
  });
  return units;
};

// A stable fingerprint of the text: JSX children create new objects every
// render, so the effect would otherwise restart on every parent re-render.
const flatten = (node) =>
  Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string') return child;
      if (isValidElement(child)) return flatten(child.props.children);
      return '';
    })
    .join('');

export function TextGenerateEffect({ words, children, className, as: Tag = 'div', typography = false, filter = true, duration = 0.5 }) {
  const [scope, animate] = useAnimate();
  const content = children ?? words ?? '';
  const units = toUnits(content);
  const signature = flatten(content);

  useEffect(() => {
    const el = scope.current;
    if (!signature || !el || !el.querySelector('span')) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const play = () => {
      animate('span', { opacity: 1, filter: filter && !reduce ? 'blur(0px)' : 'none' }, { duration: reduce ? 0 : duration || 1, delay: reduce ? 0 : stagger(0.2) });
    };
    if (reduce || typeof IntersectionObserver === 'undefined') {
      play();
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        play();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [scope, signature, animate, filter, duration]);

  const classes = [typography ? styles.typography : '', className].filter(Boolean).join(' ');
  return (
    <Tag className={classes || undefined}>
      <motion.span ref={scope} className={styles.scope}>
        {units.map((unit) => {
          if (unit.kind === 'space') return <Fragment key={unit.key}> </Fragment>;
          if (unit.kind === 'break') return <Fragment key={unit.key}>{unit.node}</Fragment>;
          return (
            <motion.span key={unit.key} className={styles.word} style={{ opacity: 0, filter: filter ? 'blur(10px)' : 'none' }}>
              {unit.kind === 'element' ? unit.node : unit.text}
            </motion.span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

export default TextGenerateEffect;
