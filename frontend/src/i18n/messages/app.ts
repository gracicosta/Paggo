import type { Messages } from '..';

/** Topo do app (abas, mês, sino, perfil) e partes da casca. */
export const appMsg = {
  // Abas (o id da página continua em português; só o nome na tela muda)
  tabDashboard: { pt: 'Dashboard', en: 'Dashboard' },
  tabTransactions: { pt: 'Transações', en: 'Transactions' },
  tabGoals: { pt: 'Metas', en: 'Goals' },
  tabInsights: { pt: 'Insights', en: 'Insights' },
  settings: { pt: 'Configurações', en: 'Settings' },
  mainNav: { pt: 'Navegação principal', en: 'Main navigation' },

  // Celular: botão "…"
  closeOptions: { pt: 'Fechar opções', en: 'Close options' },
  openOptions: {
    pt: 'Abrir opções: mês, avisos, configurações, tema e perfil',
    en: 'Open options: month, reminders, settings, theme and profile',
  },

  // Mês
  chooseMonth: { pt: 'Escolher mês', en: 'Choose month' },
  prevYear: { pt: 'Ano anterior', en: 'Previous year' },
  nextYear: { pt: 'Próximo ano', en: 'Next year' },

  // Sino
  notifications: { pt: 'Notificações', en: 'Notifications' },
  billReminders: { pt: '{n} lembretes de boleto', en: '{n} bill reminders' },
  billReminder: { pt: '1 lembrete de boleto', en: '1 bill reminder' },
  billRemindersMenu: { pt: 'Lembretes de boletos', en: 'Bill reminders' },
  noReminders: { pt: 'Nenhum boleto pedindo atenção.', en: 'No bills need attention.' },

  // Tema e perfil
  darkMode: { pt: 'Modo escuro', en: 'Dark mode' },
  guest: { pt: 'Visitante', en: 'Guest' },
  profileTitle: { pt: '{name} · Perfil', en: '{name} · Profile' },
  profileOf: { pt: 'Perfil de {name}', en: "{name}'s profile" },
  myIncome: { pt: 'Minha renda por mês', en: 'My monthly income' },
  whatsapp: { pt: 'Lembretes no WhatsApp', en: 'WhatsApp reminders' },
  changePassword: { pt: 'Trocar senha', en: 'Change password' },
  deleteAccount: { pt: 'Excluir minha conta', en: 'Delete my account' },
  logout: { pt: 'Sair da conta', en: 'Sign out' },
} satisfies Messages;
