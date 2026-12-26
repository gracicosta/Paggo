import {
  LuBan,
  LuBot,
  LuCalendar,
  LuCheck,
  LuCreditCard,
  LuFileText,
  LuKeyRound,
  LuLock,
  LuMail,
  LuScale,
  LuShare2,
  LuSparkles,
  LuTarget,
  LuTrash2,
  LuUser,
} from 'react-icons/lu';
import type { LegalDoc, LegalDocInfo, LegalSection, SummaryCard } from './legalContent';
import styles from './LegalPage.module.css';

/**
 * Tradução em inglês dos Termos de Uso e da Política de Privacidade (#17).
 * Os ids dos tópicos são os mesmos da versão em português (os links #termos-ia continuam valendo).
 * Quem manda é o texto em português (legalContent.tsx): a tela avisa isso em inglês.
 * Ao mudar o texto em português, mude aqui também.
 */

export const TERMS_EN: LegalSection[] = [
  {
    id: 'aceite',
    title: 'Accepting these terms',
    icon: LuCheck,
    body: (
      <p>
        By creating your Paggo account, you agree to these Terms of Use and to our Privacy Policy. If you do not agree,
        simply do not use the app.
      </p>
    ),
  },
  {
    id: 'quem-pode',
    title: 'Who can use it',
    icon: LuUser,
    body: (
      <p>
        Paggo is for <b>people aged 18 or over</b> with a valid CPF (Brazilian taxpayer ID). Each person can have only one
        account, and the information given at sign-up must be true.
      </p>
    ),
  },
  {
    id: 'conta',
    title: 'Your account and password',
    icon: LuKeyRound,
    body: (
      <p>
        You are responsible for keeping your password secret. If you notice any strange access, change your password and
        get in touch with us.
      </p>
    ),
  },
  {
    id: 'planos',
    title: 'Free plan and Premium',
    icon: LuCreditCard,
    body: (
      <p>
        The free plan has the main features. <b>Premium costs R$ 23.90 a month</b>, unlocks the full AI action plan and
        can be canceled whenever you want, with no fee. You keep using it until the end of the month you already paid
        for.
      </p>
    ),
  },
  {
    id: 'ia',
    title: 'The AI guides, you decide',
    icon: LuSparkles,
    body: (
      <div className={`${styles.callout} ${styles.calloutWarn}`}>
        Paggo&apos;s tips are educational. They are <b>not financial advice</b> or investment recommendations. The final
        decision is always yours.
      </div>
    ),
  },
  {
    id: 'proibido',
    title: 'What is not allowed',
    icon: LuBan,
    body: (
      <p>
        Using someone else&apos;s data, trying to break into the system or using the app for illegal activities. In these
        cases the account may be suspended.
      </p>
    ),
  },
  {
    id: 'mudancas',
    title: 'Changes to the terms',
    icon: LuCalendar,
    body: <p>If we change anything important, we will let you know by email and in the app at least 15 days in advance.</p>,
  },
  {
    id: 'contato',
    title: 'Contact',
    icon: LuMail,
    body: (
      <p>
        Questions? Write to <a href="mailto:contato@paggo.com.br">contato@paggo.com.br</a>.
      </p>
    ),
  },
];

const DATA_ROWS_EN: [string, string][] = [
  ['Full name', 'To identify you in the app'],
  ['CPF (Brazilian taxpayer ID)', 'To confirm your identity and prevent fake accounts'],
  ['Date of birth', 'To confirm that you are 18 or older'],
  ['Monthly income', 'To work out your balance, limits and goals'],
  ['Email or Google account', 'Sign-in and important notices'],
  [
    'Mobile number (WhatsApp), if you want',
    'To send reminders about bills and goals. It only starts after you confirm the number with a code.',
  ],
  [
    'Password',
    'To sign in to your account. It is stored encrypted, so not even the Paggo team can see it. People who sign in with Google do not create a Paggo password.',
  ],
];

/** Mesmas linhas de SHARING_ROWS (legalContent.tsx), em inglês. */
const SHARING_ROWS_EN: [string, string][] = [
  [
    'Google Gemini (artificial intelligence)',
    'The numbers of your month, your limits, your goals, the names of your bills and subscriptions and, in the chat, the question you write. It is used to build the monthly plan and answer the chat. It never receives your name, CPF, email or date of birth.',
  ],
  [
    'Firecrawl (web search)',
    'Only when you ask to identify where an expense was: the words of the description, without numbers (for example, “ifood”). Exchange rates, news and subscription prices are looked up on public websites, without any of your data.',
  ],
  [
    'Nvoip (WhatsApp)',
    'Only if you turn on reminders: your mobile number, your first name and the text of the message, such as the confirmation code or “You have 2 bills that need attention”. Bill names and amounts are not included in the message.',
  ],
  ['Google (sign-in)', 'Only if you sign in with Google: Google confirms who you are and sends us your name and email.'],
  ['Email service', 'Your email, to send the sign-up confirmation and the link to create a new password.'],
  ['Vercel and Render (hosting)', 'They host the app, the server and the database where your information is kept.'],
];

export const PRIVACY_EN: LegalSection[] = [
  {
    id: 'quem-somos',
    title: 'Who we are',
    icon: LuUser,
    body: (
      <p>
        Paggo is a money-organizing app. We are the <b>controller</b> of your data, that is, the one who decides how it is
        used and who is responsible for it, under Brazil&apos;s General Data Protection Law (LGPD, Law No. 13,709/2018).
      </p>
    ),
  },
  {
    id: 'dados',
    title: 'What data we collect',
    icon: LuFileText,
    body: (
      <>
        <p>We only ask for what is needed to create your account and build your dashboards:</p>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">What we use it for</th>
            </tr>
          </thead>
          <tbody>
            {DATA_ROWS_EN.map(([data, use]) => (
              <tr key={data}>
                <th scope="row">{data}</th>
                <td>{use}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>We also keep what you add yourself: income, expenses, categories, goals, bills and subscriptions.</p>
      </>
    ),
  },
  {
    id: 'uso',
    title: 'What we use it for',
    icon: LuTarget,
    body: (
      <p>
        We use your data to create and protect your account, show your charts and goals, build your action plan, send
        the reminders you ask for and meet legal obligations. <b>We never sell your data</b> and we do not use your income
        to offer credit.
      </p>
    ),
  },
  {
    id: 'ia',
    title: 'The AI does not know who you are',
    icon: LuBot,
    body: (
      <>
        <div className={styles.callout}>
          <b>Rest assured:</b> your name, CPF, email and date of birth are never sent to the AI.
        </div>
        <p>
          To build your monthly plan and answer the chat, the AI (Google Gemini) only receives the numbers of your month,
          such as “Groceries: R$ 820”, your limits and goals, and the names you gave your bills and subscriptions, such as
          “Electricity bill”. In the chat, it also reads the question you write. That is why you should <b>not write</b>{' '}
          your CPF, password or other personal data <b>in the chat</b>.
        </p>
      </>
    ),
  },
  {
    id: 'compartilhamento',
    title: 'Who we share it with',
    icon: LuShare2,
    body: (
      <>
        <p>Only with the services that make the app work. Each one receives only what is needed:</p>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">What it receives and why</th>
            </tr>
          </thead>
          <tbody>
            {SHARING_ROWS_EN.map(([service, what]) => (
              <tr key={service}>
                <th scope="row">{service}</th>
                <td>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>We do not sell your data to anyone. Authorities only receive data when the law requires it.</p>
      </>
    ),
  },
  {
    id: 'direitos',
    title: 'Your rights',
    icon: LuScale,
    body: (
      <p>
        Under the LGPD you can, at any time: see what data we have, correct it, download a copy, ask for it to be deleted
        and withdraw your consent.
      </p>
    ),
  },
  {
    id: 'excluir',
    title: 'How to delete your account',
    icon: LuTrash2,
    body: (
      <ol className={styles.steps}>
        <li>
          <span>
            Tap your <b>profile</b> at the top of the screen and choose <b>Delete my account</b>.
          </span>
        </li>
        <li>
          <span>
            Confirm with your <b>password</b>. If you sign in with Google, type your <b>email</b>.
          </span>
        </li>
        <li>
          <span>
            Done. We erase your data within <b>30 days</b>, except what the law requires us to keep.
          </span>
        </li>
      </ol>
    ),
  },
  {
    id: 'seguranca',
    title: 'Security',
    icon: LuLock,
    body: (
      <p>
        We use an encrypted connection (HTTPS), passwords protected with hashing and access restricted to the team. If
        something goes wrong, we will notify you and the ANPD (Brazil&apos;s data protection authority).
      </p>
    ),
  },
  {
    id: 'contato',
    title: 'Talk to us',
    icon: LuMail,
    body: (
      <p>
        Data protection officer (DPO): <a href="mailto:privacidade@paggo.com.br">privacidade@paggo.com.br</a>. We reply
        within 15 days.
      </p>
    ),
  },
];

export const SUMMARY_EN: Record<LegalDoc, SummaryCard[]> = {
  termos: [
    {
      icon: LuUser,
      title: 'For people 18 and over',
      text: 'One account per person, with a valid CPF and true information.',
      tags: ['18+', 'CPF'],
      color: '#7c3aed',
    },
    {
      icon: LuCreditCard,
      title: 'Free or Premium',
      text: 'Premium costs R$ 23.90 a month and you can cancel whenever you want, with no fee.',
      tags: ['No fee'],
      color: '#0369a1',
    },
    {
      icon: LuSparkles,
      title: 'The AI guides',
      text: 'The tips are educational. They are not financial advice: you are the one who decides.',
      tags: ['Educational'],
      color: '#047857',
    },
    {
      icon: LuBan,
      title: 'Use it with respect',
      text: "No using someone else's data or trying to break into the system.",
      tags: ['Rules'],
      color: '#be123c',
    },
  ],
  privacidade: [
    {
      icon: LuFileText,
      title: 'What we collect',
      text: 'Name, CPF, date of birth, income, email, password and, if you want, your WhatsApp. Only what is needed.',
      tags: ['Name', 'CPF', 'Income'],
      color: '#7c3aed',
    },
    {
      icon: LuTarget,
      title: 'What we use it for',
      text: 'To create your account, confirm you are 18+ and build your charts and goals.',
      tags: ['Account', 'Goals'],
      color: '#0369a1',
    },
    {
      icon: LuBot,
      title: 'The AI does not see you',
      text: 'The AI receives amounts, categories and bill names. Never your name or documents.',
      tags: ['Anonymous'],
      color: '#047857',
    },
    {
      icon: LuTrash2,
      title: 'You are in charge',
      text: 'Download, correct or delete your data whenever you want. To delete it, use your profile menu.',
      tags: ['LGPD art. 18'],
      color: '#be123c',
    },
  ],
};

export const DOCS_EN: Record<LegalDoc, LegalDocInfo> = {
  termos: {
    label: 'Terms of Use',
    title: 'Clear rules,',
    titleAccent: 'no legalese.',
    tag: 'Terms of Use',
    intro: 'These are the rules for using Paggo. First the summary, then the details.',
    readTime: '3 min read',
    sections: TERMS_EN,
  },
  privacidade: {
    label: 'Privacy',
    title: 'Your privacy,',
    titleAccent: 'no legalese.',
    tag: 'Privacy Policy · LGPD',
    intro: 'What Paggo keeps about you, what it is for and how to erase it all whenever you want. First the summary, then the details.',
    readTime: '4 min read',
    sections: PRIVACY_EN,
  },
};
