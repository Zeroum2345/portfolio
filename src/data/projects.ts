import type { ImageMetadata } from 'astro';
import type { Text } from './text';
import toolverdict from '../assets/toolverdict.png';

export interface Project {
  name: string;
  description: Text;
  stack: string[];
  github: string;
  demo?: string;
  preview?: { src: ImageMetadata; alt: Text };
  inDevelopment?: boolean;
}

export const projects: Project[] = [
  {
    name: 'toolverdict',
    description: {
      en: 'Tells you whether new tool descriptions really help an AI model, or only cost more. I tested an official rewrite with 960 answers from two small local models: about 53% more tokens, and no proof that it helped.',
      pt: 'Diz se as novas descrições das ferramentas ajudam mesmo um modelo de IA ou só custam mais. Testei uma reescrita oficial com 960 respostas de dois modelos locais pequenos: cerca de 53% mais tokens e nenhuma prova de que ajudou.',
    },
    stack: ['Python', 'MCP', 'SQLite', 'React', 'TypeScript'],
    github: 'https://github.com/Zeroum2345/mcp-tester',
    demo: 'https://zeroum2345.github.io/mcp-tester/',
    preview: {
      src: toolverdict,
      alt: {
        en: 'The toolverdict results page: the verdict is “Inconclusive”, and version B used 54% more tokens.',
        pt: 'Página de resultados do toolverdict, em inglês: o veredito é “Inconclusive” (inconclusivo), e a versão B usou 54% mais tokens.',
      },
    },
  },
  {
    name: 'invoicegate',
    description: {
      en: 'It will read Brazilian invoices with a model that runs on your own computer, check the fields in code, and send only the doubtful ones to a person.',
      pt: 'Vai ler notas fiscais com um modelo que roda no próprio computador, conferir os campos em código e mandar só as duvidosas para uma pessoa.',
    },
    stack: ['Python', 'Ollama', 'Qwen3-VL'],
    github: 'https://github.com/Zeroum2345/invoicegate',
    inDevelopment: true,
  },
];
