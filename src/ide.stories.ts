import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/ProjectIDE',
  id: 'penpot-ide',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Overview = { name: 'ワークベンチ', args: { start: 'ide/overview/4' } };
export const Graph = { name: 'グラフ', args: { start: 'ide/graph/4' } };
export const Table = { name: 'テーブル', args: { start: 'ide/table/4' } };
export const Board = { name: 'ボード', args: { start: 'ide/board/4' } };
export const Timeline = { name: 'タイムライン', args: { start: 'ide/timeline/4' } };
export const Validation = { name: '検証', args: { start: 'ide/validation/4' } };
export const Run = { name: 'シミュレーション', args: { start: 'ide/run/4' } };
export const Reviews = { name: 'レビュー待ち', args: { start: 'ide/reviews/4' } };
export const Diff = { name: 'Semantic Diff', args: { start: 'ide/diff/4' } };
export const Gate = { name: 'Merge Gate', args: { start: 'ide/gate/4' } };
