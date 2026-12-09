// @ts-check

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Moje kursy',
  tagline: 'Instrukcje laboratoryjne i materiały dydaktyczne',
  favicon: 'img/favicon.ico',

  url: 'https://TWOJ-LOGIN.github.io',
  baseUrl: '/sieci-komputerowe/',       // musi = nazwa repozytorium
  organizationName: 'TWOJ-LOGIN',
  projectName: 'sieci-komputerowe',
  trailingSlash: false,

  onBrokenLinks: 'warn',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'pl',
    locales: ['pl'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          id: 'sieci',
          path: 'docs-sieci',
          routeBasePath: 'sieci',                 
          sidebarPath: './sidebars-sieci.js',
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'administrowanie-sieciami',
        path: 'docs-po-adm-sieci',
        routeBasePath: 'administrowanie-sieciami',
        sidebarPath: './sidebars-po-adm-sieci.js',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'bezpieczenstwo-sieci',
        path: 'docs-po-bezp-sieci',
        routeBasePath: 'bezpieczenstwo-sieci',
        sidebarPath: './sidebars-po-bezp-sieci.js',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'sys-win-linux',
        path: 'docs-po-win-linux',
        routeBasePath: 'utwardzanie-systemu-windows-i-linux',
        sidebarPath: './sidebars-po-win-linux.js',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'network-simulator',
        path: 'network-simulator',
        routeBasePath: 'network-simulator',
        sidebarPath: './sidebars-network-simulator.js',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'temp',
        path: 'docs-temp',
        routeBasePath: 'docs-temp',
        sidebarPath: './sidebars-temp.js',
      },
    ]
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Laborki',
        items: [
          { type: 'docSidebar', docsPluginId: 'sieci', sidebarId: 'cwiczeniaSidebar', label: 'Sieci komputerowe', position: 'left' },
          { type: 'docSidebar', docsPluginId: 'administrowanie-sieciami', sidebarId: 'administrowanie-sieciamiSidebar', label: 'Administrowanie sieciami', position: 'left' },
          { type: 'docSidebar', docsPluginId: 'bezpieczenstwo-sieci', sidebarId: 'bezpieczenstwo-sieciSidebar', label: 'Testowanie bezpieczeństwa sieci TCP/IP', position: 'left' },
          { type: 'docSidebar', docsPluginId: 'sys-win-linux', sidebarId: 'sys-win-linuxSidebar', label: 'Utwardzanie systemu Windows i Linux', position: 'left' },
          { type: 'docSidebar', docsPluginId: 'network-simulator', sidebarId: 'network-simulatorSidebar', label: 'Symulator sieciowy', position: 'left' },
          { type: 'docSidebar', docsPluginId: 'temp', sidebarId: 'tempSidebar', label: 'Zadania tymczasowe', position: 'left' },
        ],
      },
      footer: {
  style: 'dark',
  links: [
    {
      title: 'Sieci',
      items: [
        { label: 'Sieci komputerowe', to: '/sieci/intro' },
        { label: 'Administrowanie sieciami', to: '/administrowanie-sieciami/intro' },
      ],
    },
    {
      title: 'Bezpieczeństwo',
      items: [
        { label: 'Testowanie bezpieczeństwa sieci TCP/IP', to: '/bezpieczenstwo-sieci/intro' },
        { label: 'Utwardzanie systemu Windows i Linux', to: '/utwardzanie-systemu-windows-i-linux/intro' },
      ],
    },
    {
      title: 'Narzędzia',
      items: [
        { label: 'Symulator sieciowy', to: '/network-simulator/intro' },
      ],
    },
  ],
  copyright: `© ${new Date().getFullYear()} Mateusz Dampc. Materiały własne — wszystkie prawa zastrzeżone. Cytowane źródła zewnętrzne pozostają własnością ich autorów (patrz bibliografia przy każdym ćwiczeniu).`,
},
      prism: {
        additionalLanguages: ['bash', 'diff', 'json'],
      },
    }),
};

module.exports = config;