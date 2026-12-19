import type { Exercise } from './types';
import { FileUpload } from './structure/FileUpload';
import { NestedIframes } from './structure/NestedIframes';
import { RandomIds } from './structure/RandomIds';
import { ShadowDom } from './structure/ShadowDom';

// Shadow DOM, nested iframes, table with random ids, file upload that stays in the browser
export const structure: Exercise[] = [
  { id: 'shadow-dom', group: 'structure', title: 'Shadow DOM', task: 'Type a name, press Greet and check the greeting. Then tick the checkbox that sits in a second shadow root.', Component: ShadowDom },
  { id: 'nested-iframes', group: 'structure', title: 'Nested iframes', task: 'Reach the input inside the inner frame, type a text, press the button and check the result.', Component: NestedIframes },
  { id: 'random-ids', group: 'structure', title: 'Random ids', task: 'Add "Coffee Maker" without using an id. Press Shuffle ids and do it again.', Component: RandomIds },
  { id: 'file-upload', group: 'structure', title: 'File upload', task: 'Upload one or more files and check their name, size and type. Text files also show a preview.', Component: FileUpload },
];
