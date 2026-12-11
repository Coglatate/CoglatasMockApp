import type { StorybookConfig } from '@storybook/angular';

export default {
  framework: { name: '@storybook/angular', options: {} },
  stories: ['../src/demo.stories.ts', '../src/product/*.stories.ts', '../src/{workspace,projects,ide,communication,files,reports}.stories.ts'],
  staticDirs: ['./public'],
  webpackFinal(config, { configType }) {
    if (configType === 'PRODUCTION') config.devtool = false;
    return config;
  },
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
} satisfies StorybookConfig;
