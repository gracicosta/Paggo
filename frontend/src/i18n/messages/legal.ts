import type { Messages } from '..';

/** Moldura da página de Termos e Privacidade (o texto dos documentos fica em pages/Legal). */
export const legalMsg = {
  documents: { pt: 'Documentos', en: 'Documents' },
  back: { pt: 'Voltar', en: 'Back' },
  updated: { pt: 'Atualizada em {date}', en: 'Updated on {date}' },
  translation: {
    pt: '',
    en: '<b>This is a translation to help you read.</b> The Portuguese version is the one that counts.',
  },
  readInPortuguese: { pt: '', en: 'Read in Portuguese' },

  // Ilustração do topo
  privacyChip1: { pt: 'CPF ***.482.***-07', en: 'CPF ***.482.***-07' },
  privacyChip1Small: { pt: 'Guardado com segurança', en: 'Stored securely' },
  privacyChip2: { pt: 'IA sem dados pessoais', en: 'AI without personal data' },
  privacyChip2Small: { pt: 'Só números anônimos', en: 'Only anonymous numbers' },
  privacyChip3: { pt: 'Excluir conta', en: 'Delete account' },
  privacyChip3Small: { pt: 'Quando você quiser', en: 'Whenever you want' },
  termsChip1: { pt: 'Maiores de 18 anos', en: 'People 18 and over' },
  termsChip1Small: { pt: 'Uma conta por pessoa', en: 'One account per person' },
  termsChip2: { pt: 'A IA orienta', en: 'The AI guides' },
  termsChip2Small: { pt: 'Quem decide é você', en: 'You decide' },
  termsChip3: { pt: 'Premium sem multa', en: 'Premium with no fee' },
  termsChip3Small: { pt: 'Cancele quando quiser', en: 'Cancel whenever you want' },

  summary: { pt: 'Em 30 segundos', en: 'In 30 seconds' },
  summaryText: { pt: 'O essencial antes de você aceitar', en: 'The essentials before you accept' },
  full: { pt: 'Versão completa', en: 'Full version' },
  closeAll: { pt: 'Fechar todos os tópicos', en: 'Close all topics' },
  openAll: { pt: 'Abrir todos os tópicos', en: 'Open all topics' },
  onThisPage: { pt: 'Nesta página', en: 'On this page' },
  askPrivacy: { pt: 'Quer saber como cuidamos dos seus dados?', en: 'Want to know how we take care of your data?' },
  askTerms: { pt: 'Quer ver as regras de uso do app?', en: 'Want to see the rules for using the app?' },
  readPrivacy: { pt: 'Ler a Política de Privacidade', en: 'Read the Privacy Policy' },
  readTerms: { pt: 'Ler os Termos de Uso', en: 'Read the Terms of Use' },
  talkToUs: { pt: 'Falar com a gente', en: 'Talk to us' },
  talkToDpo: { pt: 'Falar com o DPO', en: 'Talk to the DPO' },
  backWhere: { pt: 'Voltar para onde eu estava', en: 'Back to where I was' },
  footer: {
    pt: 'Versão {version} · Atualizada em {date}. Texto de exemplo para o protótipo do hackathon: os e-mails de contato são fictícios.',
    en: 'Version {version} · Updated on {date}. Sample text for the hackathon prototype: the contact emails are fictitious.',
  },
} satisfies Messages;
