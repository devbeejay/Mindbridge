/**
 * Every crisis phone number in the app lives here, and nowhere else.
 * The list ships inside the app so it works with no connection.
 *
 * Rule: a line is `verified: true` only when the same number appears on the
 * organisation's own website AND on an independent directory. Anything else
 * stays `verified: false` and is never shown or dialled (see `shownHelplines`).
 * Never guess a number.
 *
 * Last checked: 6 December 2026. Re-check every number before launch and at
 * least every 3 months after, by calling it, not only by reading websites.
 * A clinician must also review how each line is described (PRD v1.2 §8).
 */

export type Helpline = {
  id: string;
  name: string;
  /** Digits passed to the dialler, local format. */
  dial: string;
  /** How the number is written on screen and read aloud. */
  display: string;
  /** One short line: who it is for. */
  forWho: string;
  hours: string;
  cost: string;
  /** Text messages to this number reach the service. */
  acceptsSms?: boolean;
  verified: boolean;
  /** Where the number was checked. Shown in the PR, not in the app. */
  sources: string[];
  checkedOn: string;
  note?: string;
};

/** National emergency number (police, fire, ambulance). */
export const EMERGENCY: Helpline = {
  id: 'emergency-112',
  name: 'Emergency services',
  dial: '112',
  display: '112',
  forWho: 'Police, fire and ambulance',
  hours: '24 hours',
  cost: 'Free from any network',
  verified: true,
  sources: [
    'https://ncc.gov.ng/node/1397 (NCC: "the three-digit toll-free Number 112")',
    'https://technologytimes.ng/112-nigeria-steps-up-emergency-number-rollout/ (9 Jul 2026: about 35 emergency centres, works on any mobile network)',
  ],
  checkedOn: '2026-12-06',
  note:
    'Not answered in every state yet (NCC listed 17 states and the FCT; rollout continues). The screen says so and offers a helpline as well.',
};

/** Crisis and emotional-support lines, most general first. */
export const HELPLINES: Helpline[] = [
  {
    id: 'surpin',
    name: 'SURPIN helpline',
    dial: '08000787746',
    display: '0800 078 7746',
    forWho: 'Anyone having thoughts of suicide or in distress',
    hours: '24 hours',
    cost: 'Free to call',
    verified: true,
    sources: [
      'https://surpinng.com (own site: toll-free 0800 078 7746)',
      'https://lifeline-international.com/member/nigeria-surpin/ (LifeLine International member: toll-free, 24 hours)',
      'https://findahelpline.com/countries/ng/topics/suicidal-thoughts',
    ],
    checkedOn: '2026-12-06',
    note: 'Suicide Research and Prevention Initiative. Counsellors speak major Nigerian languages.',
  },
  {
    id: 'surpin-hausa',
    name: 'SURPIN Hausa line',
    dial: '08142241007',
    display: '0814 224 1007',
    forWho: 'Support in Hausa',
    hours: 'Hours not published',
    cost: 'Normal call rates',
    verified: true,
    sources: [
      'https://surpinng.com (own site: Hotline 3)',
      'https://lifeline-international.com/member/nigeria-surpin/ (Hausa line run with Jos University Teaching Hospital)',
    ],
    checkedOn: '2026-12-06',
  },
  {
    id: 'asido',
    name: 'Asido Foundation helpline',
    dial: '09028080416',
    display: '0902 808 0416',
    forWho: 'Emotional support and finding a professional',
    hours: '24 hours',
    cost: 'Normal call rates',
    acceptsSms: true,
    verified: true,
    sources: [
      'https://asidofoundation.com (own site: "24/7 Helpline" +234 902 808 0416)',
      'https://findahelpline.com/countries/ng/topics/suicidal-thoughts (phone or SMS +2349028080416)',
    ],
    checkedOn: '2026-12-06',
  },
  {
    id: 'cece-yara',
    name: 'Cece Yara child helpline',
    dial: '08008008001',
    display: '0800 800 8001',
    forWho: 'Children and young people, including abuse',
    hours: '24 hours',
    cost: 'Free to call',
    verified: true,
    sources: [
      'https://ceceyara.org (own site: "24-Hour Free Helpline", "Call is free")',
      'https://findahelpline.com/countries/ng/topics/suicidal-thoughts',
    ],
    checkedOn: '2026-12-06',
  },
  {
    id: 'mani',
    name: 'Mentally Aware Nigeria Initiative (MANI)',
    dial: '',
    display: '',
    forWho: 'Young people',
    hours: 'Not published',
    cost: 'Free',
    verified: false,
    sources: [
      'https://findahelpline.com/countries/ng/topics/suicidal-thoughts lists 0809 111 6264',
      'https://mentallyaware.org shows only a WhatsApp number, +234 916 841 7413',
    ],
    checkedOn: '2026-12-06',
    note: 'UNVERIFIED: the two sources disagree. Ask MANI which number to list before adding it.',
  },
];

/** Lines the app may show and dial. Unverified lines never reach the screen. */
export const shownHelplines = HELPLINES.filter((h) => h.verified && h.dial);

/** The line the Need help screen offers first. */
export const primaryHelpline = shownHelplines[0];

export function findHelpline(id: string | undefined): Helpline | undefined {
  if (!id) return undefined;
  if (id === EMERGENCY.id) return EMERGENCY;
  return shownHelplines.find((h) => h.id === id);
}
