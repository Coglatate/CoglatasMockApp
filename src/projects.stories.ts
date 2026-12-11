import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/Projects',
  id: 'penpot-projects',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Portfolio = { name: 'Project Portfolio', args: { start: 'projects' } };
export const Overview = { name: 'Project Overview', args: { start: 'projects/4' } };
export const Tasks = { name: 'My Tasks', args: { start: 'tasks' } };
export const List = { name: 'Task List', args: { start: 'projects/4/list' } };
export const Detail = { name: 'Task Detail', args: { start: 'projects/4/tasks/CG-204' } };
export const Board = { name: 'Board', args: { start: 'projects/4/board' } };
export const Gantt = { name: 'Gantt', args: { start: 'projects/4/gantt' } };
export const Calendar = { name: 'Calendar', args: { start: 'calendar' } };
