import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/Reports and Operations',
  id: 'penpot-reports',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Summary = { name: 'Reports', args: { start: 'reports' } };
export const Feedback = { name: 'Presentations', args: { start: 'aq/feedback' } };
export const Results = { name: 'Feedback Results', args: { start: 'aq/feedback/1' } };
export const Compare = { name: 'Presentation Comparison', args: { start: 'aq/manage' } };
export const Audit = { name: 'Audit Center', args: { start: 'admin/audit' } };
export const Announcements = { name: 'Announcements', args: { start: 'announcements' } };
