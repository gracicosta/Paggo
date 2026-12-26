import type { Messages } from '..';

/** Palavras das datas usadas em várias telas. */
export const datesMsg = {
  today: { pt: 'Hoje', en: 'Today' },
  yesterday: { pt: 'Ontem', en: 'Yesterday' },
  todaySuffix: { pt: ' (hoje)', en: ' (today)' },
  chooseDate: { pt: 'Escolher data', en: 'Choose a date' },
  date: { pt: 'Data', en: 'Date' },
  prevMonth: { pt: 'Mês anterior', en: 'Previous month' },
  nextMonth: { pt: 'Próximo mês', en: 'Next month' },
  close: { pt: 'Fechar', en: 'Close' },
  changeDate: { pt: '{label}: {date}. Mudar data', en: '{label}: {date}. Change date' },
} satisfies Messages;
