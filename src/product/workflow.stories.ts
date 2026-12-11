import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular';
import { ProductWorkflow, workflowProviders } from './workflow';

const meta = {
  title: 'Product/Workflow',
  component: ProductWorkflow,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<ProductWorkflow>;
export default meta;

type Story = StoryObj<typeof meta>;

function entry(path: string, readOnly = false) {
  return [applicationConfig({ providers: workflowProviders(path, readOnly) })];
}

export const Workspaces: Story = {
  name: 'ワークスペースから始める',
  decorators: entry('workspaces')
};
export const Projects: Story = {
  name: 'プロジェクト一覧',
  decorators: entry('projects')
};
export const Task: Story = {
  name: 'CG-204 の編集と保存',
  decorators: entry('projects/4/tasks/CG-204')
};
export const ReadOnly: Story = {
  name: 'CG-204 の閲覧権限のみ',
  decorators: entry('projects/4/tasks/CG-204', true)
};
