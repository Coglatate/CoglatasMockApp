import type { Meta, StoryObj } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Demo/Interactive Demo',
  id: 'demo',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

type Story = StoryObj<MockAppComponent>;

export const FullApp: Story = {
  name: 'Start from Home',
  args: { start: 'home', persistent: true, label: 'Coglatas Full Demo' },
};

export const SignIn: Story = {
  name: 'Start from Sign-in',
  args: { start: 'login', label: 'Sign in with a Demo Account' },
};

export const Conversation: Story = {
  name: 'From Conversation to Task',
  args: { start: 'team/design', label: 'Review Design and Update Tasks' },
};

export const Release: Story = {
  name: 'Plan Changes and Review',
  args: { start: 'ide/graph/4/CG-204', label: 'Update Effort for CG-204' },
};

export const Feedback: Story = {
  name: 'Presentation Feedback and Results',
  args: { start: 'aq/feedback/1/answer', label: 'Presentation Feedback' },
};

export const CreateTask: Story = {
  name: 'Create a Project Task',
  args: { start: 'projects/4/tasks/new', label: 'Create a Task and Open the Board' },
};
