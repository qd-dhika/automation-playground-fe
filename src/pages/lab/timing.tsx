import { CountingText, DelayedElement, InfiniteScroll, MovingButton, Progress } from './timing/components';
import type { Exercise } from './types';

// Element that appears late, infinite scroll, loading bar, content that changes by itself.
// Every delay is fixed and written in the card text, so a test can rely on it.
export const timing: Exercise[] = [
  { id: 'delayed-element', group: 'timing', title: 'Element that shows up late', task: 'Wait for a message that is not in the DOM yet, and for an element that is in the DOM but hidden.', Component: DelayedElement },
  { id: 'infinite-scroll', group: 'timing', title: 'Infinite scroll', task: 'Scroll inside the box until all 50 items are loaded and "No more items" appears.', Component: InfiniteScroll },
  { id: 'progress', group: 'timing', title: 'Progress bar', task: 'Start the bar and wait until it reports Done, then reset it.', Component: Progress },
  { id: 'counting-text', group: 'timing', title: 'Text that keeps changing', task: 'Wait for the text to reach Ready before Continue can be clicked.', Component: CountingText },
  { id: 'moving-button', group: 'timing', title: 'Button that moves', task: 'Click a button that slides for 2 seconds. It also works with reduced motion on.', Component: MovingButton },
];
