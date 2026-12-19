import type { ComponentType } from 'react';

export type LabGroup = 'interactions' | 'structure' | 'timing';

/** One practice card on /lab. Every test id inside a card starts with `lab-<id>-`. */
export interface Exercise {
  /** Short, lowercase, dashes only. The card itself is data-testid="lab-<id>" and has the anchor #<id>. */
  id: string;
  group: LabGroup;
  title: string;
  /** What the learner has to automate, in one or two sentences */
  task: string;
  Component: ComponentType;
}
