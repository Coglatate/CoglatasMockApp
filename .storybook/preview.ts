import type { Preview } from '@storybook/angular';

// The rendered mock and product UI uses Japanese. Storybook metadata is English.
document.documentElement.lang = 'ja';
document.documentElement.dataset['coglatasTheme'] = 'dark';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: {
        order: ['Demo', ['Interactive Demo', ['Start from Home']], 'Product', 'Penpot'],
      },
    },
  },
};
export default preview;
