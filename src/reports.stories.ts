import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/集計と運用',
  id: 'penpot-reports',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Summary = { name: 'レポート', args: { start: 'reports' } };
export const Feedback = { name: '発表一覧', args: { start: 'aq/feedback' } };
export const Results = { name: '回答の集計', args: { start: 'aq/feedback/1' } };
export const Compare = { name: '発表の比較', args: { start: 'aq/manage' } };
export const Audit = { name: '監査センター', args: { start: 'admin/audit' } };
export const Announcements = { name: 'お知らせ', args: { start: 'announcements' } };
