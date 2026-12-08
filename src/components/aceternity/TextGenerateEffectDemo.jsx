'use client';

import { TextGenerateEffect } from './TextGenerateEffect';

// Reference demo from the Aceternity registry, kept as a drop-in example of the
// component's source `words` API and its original typography. The live usage of
// the effect is the site-wide application across headings and paragraphs.
const words = `Oxygen gets you high. In a catastrophic emergency, we're taking giant, panicked breaths. Suddenly you become euphoric, docile. You accept your fate. It's all right here. Emergency water landing, six hundred miles an hour. Blank faces, calm as Hindu cows`;

export default function TextGenerateEffectDemo() {
  return <TextGenerateEffect words={words} typography />;
}
