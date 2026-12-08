import type { ComponentType } from "react";
import { subjectById } from "../data/catalog";
import { webChallenges } from "../data/webChallenges";
import type { TopicId } from "../types";
import { PracticeDock } from "./genaiPractice";
import { UnitContext } from "./shared/unit";

/**
 * Web Technologies demos get the same "Try a challenge" strip as the other subjects, so their scores are
 * saved too. The demo and its strip form one card, like the other subjects; the demo itself is not changed.
 */

// One attempt per question with a hint, like the upgraded subjects; only the strip uses this context.
const TEACH = { subject: null, upgraded: true };

/** demo key → the Web Technologies concept that shows it. */
function webDemoConcepts(): Map<string, { topicId: TopicId; conceptId: string }> {
  const map = new Map<string, { topicId: TopicId; conceptId: string }>();
  subjectById.web.topics.forEach((topic) =>
    topic.concepts.forEach((concept) => {
      if (concept.demo && !map.has(concept.demo)) map.set(concept.demo, { topicId: topic.id, conceptId: concept.id });
    }),
  );
  return map;
}

export function withWebChallenges(demos: Record<string, ComponentType>) {
  webDemoConcepts().forEach(({ topicId, conceptId }, key) => {
    const Demo = demos[key];
    const items = webChallenges[conceptId];
    if (!Demo || !items?.length) return;
    const Unit = () => (
      <div className="web-unit">
        <Demo />
        <UnitContext.Provider value={TEACH}>
          <PracticeDock topicId={topicId} conceptId={conceptId} revealed items={items} />
        </UnitContext.Provider>
      </div>
    );
    Unit.displayName = `WebUnit(${Demo.displayName ?? Demo.name})`;
    demos[key] = Unit;
  });
}
