export type Lang = 'en' | 'pt';
export type Text = Record<Lang, string>;

export const links = {
  email: 'marcuspsferreira@gmail.com',
  linkedin: 'https://www.linkedin.com/in/marcus-mpsf',
  github: 'https://github.com/Zeroum2345',
};

const en = {
  htmlLang: 'en',
  title: 'Marcus Ferreira, Software Engineer, AI',
  description: 'Marcus Ferreira builds software with AI and measures whether it really works.',
  skip: 'Skip to content',
  menu: 'Main menu',
  brainMenu: 'Sections in the brain',
  pause: 'Pause motion',
  play: 'Resume motion',
  otherLang: 'Português',
  nav: { projects: 'Projects', workflow: 'Workflow', about: 'About', contact: 'Contact' },
  role: 'Software Engineer, AI',
  tagline: 'I build software with AI, and I measure whether it really works.',
  seeProjects: 'See projects',
  photoAlt: 'Portrait of Marcus Ferreira',
  demo: 'Live results',
  code: 'Code on GitHub',
  inDevelopment: 'In development',
  workflowIntro:
    'Claude Code writes most of the code. I choose the problem, set the rules and make sure the result can be trusted.',
  checksTitle: 'The checks can say no',
  checks: [
    {
      project: 'invoicegate',
      text: 'The pass mark was 7 of 10 item tables, set before the test. The model got 5. We changed how it reads the page and tested on 10 new fictional invoices: 7, a pass with no margin.',
    },
    {
      project: 'toolverdict',
      text: 'An automated browser test found an invisible box, left by the AI, that covered the buttons.',
    },
  ],
  decisions: 'Every decision is on record, including where the AI got it wrong:',
  about: 'I research AI agents that manage 5G networks, at SPLab with IBM.',
  facts: [
    ['Research', 'I compared prompt and model combinations for an agent that makes network slicing decisions. The best one reached 98% accuracy; the weakest, 78%.'],
    ['Paper', 'Co-author of <cite lang="en">An MCP-based Solution for Managing Slices in Private 5G Networks</cite>, WGRS 2026.'],
    ['Startup', 'Co-founder and tech lead of Pirraio Tech, 2021 to 2023. I led a team of three and we delivered software for three clients.'],
    ['Education', 'Computer Science, Federal University of Campina Grande (UFCG).'],
    ['Award', 'Winner of the Brazilian Technology Olympiad (OBT), with a visit to the MIT campus as part of the prize.'],
  ],
  resume: 'Résumé (PDF)',
  contactTitle: 'Get in touch',
  credit: 'The points of the brain come from the MNI ICBM152 2009a atlas.',
  font: 'Font: Host Grotesk',
  fontLicense: 'license',
};

const pt: typeof en = {
  htmlLang: 'pt-BR',
  title: 'Marcus Ferreira, Engenheiro de Software com foco em IA',
  description: 'Marcus Ferreira cria software com IA e mede se ele funciona de verdade.',
  skip: 'Pular para o conteúdo',
  menu: 'Menu principal',
  brainMenu: 'Seções no cérebro',
  pause: 'Pausar movimento',
  play: 'Retomar movimento',
  otherLang: 'English',
  nav: { projects: 'Projetos', workflow: 'Workflow', about: 'Sobre', contact: 'Contato' },
  role: 'Engenheiro de Software com foco em IA',
  tagline: 'Crio software com IA e meço se ele funciona de verdade.',
  seeProjects: 'Ver projetos',
  photoAlt: 'Retrato de Marcus Ferreira',
  demo: 'Ver os resultados (em inglês)',
  code: 'Código no GitHub',
  inDevelopment: 'Em desenvolvimento',
  workflowIntro:
    'O Claude Code escreve a maior parte do código. Eu escolho o problema, defino as regras e garanto que dá para confiar no resultado.',
  checksTitle: 'A conferência pode reprovar',
  checks: [
    {
      project: 'invoicegate',
      text: 'O mínimo era acertar 7 de 10 tabelas de itens, definido antes do teste. O modelo acertou 5. Mudamos a forma como ele lê a página e testamos com 10 notas fictícias novas: 7, aprovado sem folga.',
    },
    {
      project: 'toolverdict',
      text: 'Um teste automático no navegador achou uma caixa invisível, deixada pela IA, que cobria os botões.',
    },
  ],
  decisions: 'Toda decisão fica registrada, inclusive onde a IA errou (em inglês):',
  about: 'Pesquiso agentes de IA que gerenciam redes 5G, no SPLab com a IBM.',
  facts: [
    ['Pesquisa', 'Comparei combinações de prompt e modelo para um agente que toma decisões de network slicing. A melhor chegou a 98% de acurácia; a mais fraca, a 78%.'],
    ['Artigo', 'Coautor de <cite lang="en">An MCP-based Solution for Managing Slices in Private 5G Networks</cite>, WGRS 2026.'],
    ['Startup', 'Cofundador e tech lead da Pirraio Tech, de 2021 a 2023. Liderei um time de três pessoas e entregamos software para três clientes.'],
    ['Formação', 'Ciência da Computação, Universidade Federal de Campina Grande (UFCG).'],
    ['Prêmio', 'Vencedor da Olimpíada Brasileira de Tecnologia (OBT), com visita ao campus do MIT como parte do prêmio.'],
  ],
  resume: 'Currículo (PDF)',
  contactTitle: 'Fale comigo',
  credit: 'Os pontos do cérebro vêm do atlas MNI ICBM152 2009a.',
  font: 'Fonte: Host Grotesk',
  fontLicense: 'licença',
};

export const text = { en, pt };
