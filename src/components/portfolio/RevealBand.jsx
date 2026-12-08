import { TextRevealCard, TextRevealCardDescription, TextRevealCardTitle } from '../aceternity/TextRevealCard';

// A quiet interlude between the Journey sections and the contact footer: the
// dim line states the student side, the cursor sweep reveals the venture side.
// Both lines are real profile facts; nothing is invented here.
export default function RevealBand() {
  return (
    <section className="editorial-section reveal-band" aria-label="A card that reveals a hidden line">
      <div className="container">
        <TextRevealCard text="Computer science student" revealText="Campus Ninja co-founder">
          <TextRevealCardTitle>Look closer</TextRevealCardTitle>
          <TextRevealCardDescription>Hover across the card — or drag your finger across it — to reveal the hidden line.</TextRevealCardDescription>
        </TextRevealCard>
      </div>
    </section>
  );
}
