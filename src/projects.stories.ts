import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/プロジェクト',
  id: 'penpot-projects',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Portfolio = { name: 'プロジェクト一覧', args: { start: 'projects' } };
export const Overview = { name: 'プロジェクト概要', args: { start: 'projects/4' } };
export const Tasks = { name: '自分のタスク', args: { start: 'tasks' } };
export const List = { name: 'タスク表', args: { start: 'projects/4/list' } };
export const Detail = { name: 'タスク詳細', args: { start: 'projects/4/tasks/CG-204' } };
export const Board = { name: 'ボード', args: { start: 'projects/4/board' } };
export const Gantt = { name: 'ガント', args: { start: 'projects/4/gantt' } };
export const Calendar = { name: 'カレンダー', args: { start: 'calendar' } };
