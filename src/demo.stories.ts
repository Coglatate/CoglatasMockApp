import type { Meta, StoryObj } from '@storybook/angular';
import { MockAppComponent } from './mock-app.component';

export default {
  title: 'Demo/操作デモ',
  id: 'demo',
  component: MockAppComponent,
  parameters: { controls: { disable: true } },
} satisfies Meta<MockAppComponent>;

type Story = StoryObj<MockAppComponent>;

export const FullApp: Story = {
  name: 'ホームから始める',
  args: { start: 'home', persistent: true, label: 'Coglatas 通しデモ' },
};

export const SignIn: Story = {
  name: 'サインインから始める',
  args: { start: 'login', label: 'デモアカウントでサインイン' },
};

export const Conversation: Story = {
  name: '会話からタスクへ',
  args: { start: 'team/design', label: 'デザインの確認とタスクの更新' },
};

export const Release: Story = {
  name: '計画の変更とレビュー',
  args: { start: 'ide/graph/4/CG-204', label: 'CG-204 の工数変更' },
};

export const Feedback: Story = {
  name: '発表への回答と集計',
  args: { start: 'aq/feedback/1/answer', label: '発表へのフィードバック' },
};
