import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/メッセージ',
  id: 'penpot-communication',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Channel = { name: 'チームチャンネル', args: { start: 'team/design' } };
export const Thread = { name: 'スレッド', args: { start: 'team/design/thread/3' } };
export const Direct = { name: 'ダイレクトメッセージ', args: { start: 'dm/sato' } };
export const Group = { name: 'グループDM', args: { start: 'dm/ui' } };
export const Inbox = { name: '受信トレイ', args: { start: 'inbox' } };
