import type { ConversationStarter, HelplineItem } from '../types/kaway';

export const CRISIS_HELPLINES: HelplineItem[] = [
  {
    id: 'ncmh',
    region: 'Philippines',
    name: 'NCMH Crisis Hotline',
    description: 'National Center for Mental Health free confidential crisis support.',
    availability: '24/7 Free Support',
    channels: [
      {
        label: 'Luzon Landline (Toll-Free)',
        value: '1553',
        href: 'tel:1553',
        copyValue: '1553',
      },
      {
        label: 'Smart / TNT',
        value: '0919-057-1553',
        href: 'tel:+639190571553',
        copyValue: '0919-057-1553',
      },
      {
        label: 'Globe / TM',
        value: '0917-899-8727',
        href: 'tel:+639178998727',
        copyValue: '0917-899-8727',
      },
      {
        label: 'Mobile Line',
        value: '0966-351-4518',
        href: 'tel:+639663514518',
        copyValue: '0966-351-4518',
      },
    ],
  },
  {
    id: 'intouch',
    region: 'Philippines',
    name: 'In Touch Crisis Line',
    description: 'Confidential emotional support and crisis counseling.',
    availability: '24/7 Crisis Line',
    channels: [
      {
        label: 'Metro Manila Landline',
        value: '(02) 8893-7603',
        href: 'tel:+63288937603',
        copyValue: '(02) 8893-7603',
      },
      {
        label: 'Globe Mobile',
        value: '0917-800-1123',
        href: 'tel:+639178001123',
        copyValue: '0917-800-1123',
      },
    ],
  },
  {
    id: 'tawag-paglaum',
    region: 'Philippines',
    name: 'Tawag Paglaum — Centro Bisaya',
    description: '24/7 helpline supporting Visayas and communities across the Philippines.',
    availability: '24/7 Mobile Support',
    channels: [
      {
        label: 'Mobile Line',
        value: '0966-467-9626',
        href: 'tel:+639664679626',
        copyValue: '0966-467-9626',
      },
    ],
  },
  {
    id: 'us-canada-988',
    region: 'US & Canada',
    name: '988 Suicide & Crisis Lifeline',
    description: 'Free, confidential support from trained crisis counselors.',
    availability: '24/7 Call or Text',
    channels: [
      {
        label: 'Call or Text',
        value: '988',
        href: 'tel:988',
        copyValue: '988',
      },
    ],
  },
  {
    id: 'international',
    region: 'Worldwide',
    name: 'Find A Helpline',
    description: 'Verified directory of free, confidential local helplines across 130+ countries.',
    availability: 'Global Directory',
    channels: [
      {
        label: 'Online Directory',
        value: 'findahelpline.com',
        href: 'https://findahelpline.com',
      },
    ],
  },
];

export const CONVERSATION_STARTERS: ConversationStarter[] = [
  {
    id: 'en',
    languageLabel: 'English',
    prompt: 'I feel completely drained lately and I just need a quiet place to let it out.',
  },
  {
    id: 'tl',
    languageLabel: 'Tagalog',
    prompt: 'Sobrang bigat ng pakiramdam ko nitong mga nakaraang araw at pagod na pagod na ako.',
  },
  {
    id: 'taglish',
    languageLabel: 'Taglish',
    prompt: 'Hindi ko na alam kung burnout lang ba ito, pero sobrang overwhelmed na ako sa lahat.',
  },
];
