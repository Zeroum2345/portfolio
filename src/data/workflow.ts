import type { Text } from './text';

export interface Step {
  skill: string;
  title: Text;
  why: Text;
  proof?: { text: Text; href: string };
}

const decisions = 'https://github.com/Zeroum2345/mcp-tester/blob/main/docs/decisions.md';

export const newProject: { title: Text; steps: Step[] } = {
  title: { en: 'New project', pt: 'Projeto novo' },
  steps: [
    {
      skill: 'grill-me',
      title: { en: 'Interview', pt: 'Entrevista' },
      why: {
        en: 'The AI questions scope, risks and alternatives before it writes code.',
        pt: 'A IA questiona escopo, riscos e alternativas antes de escrever código.',
      },
      proof: {
        text: {
          en: 'In toolverdict, it raised the minimum from 20 to 40 test tasks.',
          pt: 'No toolverdict, o mínimo subiu de 20 para 40 tarefas de teste.',
        },
        href: decisions,
      },
    },
    {
      skill: 'propose',
      title: { en: 'Proposals', pt: 'Propostas' },
      why: { en: 'Compare the options before choosing one.', pt: 'Comparar os caminhos antes de escolher um.' },
    },
  ],
};

export const ongoingProject: { title: Text; steps: Step[] } = {
  title: { en: 'Project already under way', pt: 'Projeto em andamento' },
  steps: [
    {
      skill: 'research-codebase',
      title: { en: 'Research', pt: 'Pesquisa' },
      why: { en: 'Understand what is there before changing it.', pt: 'Entender o que já existe antes de mudar.' },
    },
    {
      skill: 'propose + grill-me',
      title: { en: 'Proposals and interview', pt: 'Propostas e entrevista' },
      why: {
        en: 'The options are questioned against the code that exists.',
        pt: 'Os caminhos são questionados com base no código que existe.',
      },
    },
  ],
};

export const shared: { title: Text; steps: Step[] } = {
  title: { en: 'Both continue here', pt: 'Os dois seguem aqui' },
  steps: [
    {
      skill: 'make-plan',
      title: { en: 'Plan', pt: 'Plano' },
      why: {
        en: 'Agree on what changes and how it will be checked.',
        pt: 'Combinar o que muda e como será conferido.',
      },
    },
    {
      skill: 'implement + ponytail',
      title: { en: 'Build', pt: 'Implementação' },
      why: {
        en: 'The least code that solves it. Simple searches go to a cheaper agent.',
        pt: 'O menor código que resolve. Buscas simples vão para um agente mais barato.',
      },
    },
    {
      skill: 'review-code',
      title: { en: 'Test', pt: 'Teste' },
      why: { en: 'A separate agent checks what the other one wrote.', pt: 'Um agente separado confere o que o outro escreveu.' },
    },
  ],
};

// Branches off the build step.
export const interfaceStep: Step = {
  skill: 'impeccable',
  title: { en: 'Interface, if there is a screen', pt: 'Interface, se houver tela' },
  why: { en: 'Design gets a step of its own.', pt: 'O design ganha uma etapa própria.' },
};
