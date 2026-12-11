import type { Preview } from '@storybook/angular';

document.documentElement.lang = 'ja';
document.documentElement.dataset['coglatasTheme'] = 'dark';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    options: { storySort: { order: ['Demo', 'Product', 'Penpot'] } },
  },
};
export default preview;
