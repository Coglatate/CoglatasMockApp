import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/ファイル',
  id: 'penpot-files',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Hub = { name: 'ファイル一覧', args: { start: 'files' } };
export const Project = { name: 'プロジェクトファイル', args: { start: 'files/project/4' } };
export const Preview = { name: 'プレビューと転送キュー', args: { start: 'files/1' } };
export const Artifacts = { name: '成果物', args: { start: 'files/artifacts' } };
export const Report = { name: '判定レポート', args: { start: 'files/report' } };
