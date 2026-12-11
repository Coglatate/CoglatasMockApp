import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

addons.setConfig({
  layoutCustomisations: { showPanel: () => false },
  enableShortcuts: false,
  theme: create({
    base: 'dark',
    brandTitle: 'Coglatas',
    brandUrl: './demo.html',
    brandTarget: '_blank',
    colorPrimary: '#1386ff',
    colorSecondary: '#75baff',
    appBg: '#0d1520',
    appContentBg: '#0b141d',
    appBorderColor: '#263a4d',
    barBg: '#131f2b',
    fontBase: '"Segoe UI","Noto Sans JP","Yu Gothic UI",sans-serif',
  }),
});
