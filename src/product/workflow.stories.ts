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
  name: 'Start from Workspaces',
  decorators: entry('workspaces')
};
export const Projects: Story = {
  name: 'Project Portfolio',
  decorators: entry('projects')
};
export const CreateTask: Story = {
  name: 'Create a Project Task',
  decorators: entry('projects/4/tasks/new')
};
export const Task: Story = {
  name: 'Edit and Save CG-204',
  decorators: entry('projects/4/tasks/CG-204')
};
export const ReadOnly: Story = {
  name: 'CG-204 Read-only Access',
  decorators: entry('projects/4/tasks/CG-204', true)
};
