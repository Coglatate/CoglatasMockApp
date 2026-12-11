import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/ProjectIDE',
  id: 'penpot-ide',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Overview = { name: 'Workbench', args: { start: 'ide/overview/4' } };
export const Graph = { name: 'Graph', args: { start: 'ide/graph/4' } };
export const Table = { name: 'Table', args: { start: 'ide/table/4' } };
export const Board = { name: 'Board', args: { start: 'ide/board/4' } };
export const Timeline = { name: 'Timeline', args: { start: 'ide/timeline/4' } };
export const Validation = { name: 'Validation', args: { start: 'ide/validation/4' } };
export const Run = { name: 'Simulation', args: { start: 'ide/run/4' } };
export const Reviews = { name: 'Pending Reviews', args: { start: 'ide/reviews/4' } };
export const Diff = { name: 'Semantic Diff', args: { start: 'ide/diff/4' } };
export const Gate = { name: 'Merge Gate', args: { start: 'ide/gate/4' } };
