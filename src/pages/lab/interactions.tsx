import type { Exercise } from './types';
import { DragDrop } from './interactions/DragDrop';
import { Slider } from './interactions/Slider';
import { DatePicker } from './interactions/DatePicker';
import { HoverTooltip } from './interactions/HoverTooltip';
import { Dialogs } from './interactions/Dialogs';
import { NewWindow } from './interactions/NewWindow';

// Drag and drop, slider, date picker, hover tooltip, alert / confirm / prompt, new window
export const interactions: Exercise[] = [
  { id: 'drag-drop', group: 'interactions', title: 'Drag and drop', task: 'Drag the item into Zone A, then into Zone B, and check where it ended up.', Component: DragDrop },
  { id: 'slider', group: 'interactions', title: 'Slider', task: 'Set the slider to an exact value with the mouse, the keyboard or the buttons.', Component: Slider },
  { id: 'date-picker', group: 'interactions', title: 'Date picker', task: 'Open the calendar, move to another month, pick a day and read the date in the field.', Component: DatePicker },
  { id: 'hover-tooltip', group: 'interactions', title: 'Hover tooltip', task: 'Hover or focus the button and wait for the tooltip, which appears after a short delay.', Component: HoverTooltip },
  { id: 'dialogs', group: 'interactions', title: 'Alert, confirm and prompt', task: 'Handle the browser dialogs: accept, dismiss and type an answer.', Component: Dialogs },
  { id: 'new-window', group: 'interactions', title: 'New window', task: 'Open the page in a new tab, switch to it and close it again.', Component: NewWindow },
];
