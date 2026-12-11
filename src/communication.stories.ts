import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/Messaging',
  id: 'penpot-communication',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Channel = { name: 'Team Channel', args: { start: 'team/design' } };
export const Thread = { name: 'Thread', args: { start: 'team/design/thread/3' } };
export const Direct = { name: 'Direct Message', args: { start: 'dm/sato' } };
export const Group = { name: 'Group DM', args: { start: 'dm/ui' } };
export const Inbox = { name: 'Inbox', args: { start: 'inbox' } };
