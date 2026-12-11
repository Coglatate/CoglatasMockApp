import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/Files',
  id: 'penpot-files',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Hub = { name: 'File Hub', args: { start: 'files' } };
export const Project = { name: 'Project Files', args: { start: 'files/project/4' } };
export const Preview = { name: 'Preview and Transfer Queue', args: { start: 'files/1' } };
export const Artifacts = { name: 'Artifacts', args: { start: 'files/artifacts' } };
export const Report = { name: 'Readiness Report', args: { start: 'files/report' } };
