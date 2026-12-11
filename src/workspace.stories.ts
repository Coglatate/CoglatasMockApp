import type { Meta } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Penpot/Workspace',
  id: 'penpot-workspace',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

export const Home = { name: 'Home', args: { start: 'home' } };
export const Hub = { name: 'Workspace Hub', args: { start: 'workspaces/1' } };
export const Groups = { name: 'Groups', args: { start: 'workspaces/1/groups' } };
export const Members = { name: 'Members', args: { start: 'workspaces/1/members' } };
export const Invites = { name: 'Invitation Management', args: { start: 'workspaces/1/invites' } };
export const Notifications = { name: 'Notifications', args: { start: 'notifications' } };
export const Account = { name: 'Account Settings', args: { start: 'account' } };
