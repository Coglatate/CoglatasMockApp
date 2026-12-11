import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/ワークスペース',
  id: 'penpot-workspace',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Home = { name: 'ホーム', args: { start: 'home' } };
export const Hub = { name: 'ワークスペース一覧', args: { start: 'workspaces/1' } };
export const Groups = { name: 'グループ', args: { start: 'workspaces/1/groups' } };
export const Members = { name: 'メンバー', args: { start: 'workspaces/1/members' } };
export const Invites = { name: '招待の管理', args: { start: 'workspaces/1/invites' } };
export const Notifications = { name: '通知', args: { start: 'notifications' } };
export const Account = { name: 'アカウント設定', args: { start: 'account' } };
