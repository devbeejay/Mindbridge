import type { FlowIconName } from '@/components/icons/FlowIcon';

import type { UserType } from './OnboardingContext';

/** "What best describes you?", in set-up and on Edit profile. */
export const userTypeOptions: { value: UserType; title: string; detail: string; icon: FlowIconName }[] = [
  { value: 'student', title: 'Student', detail: 'Coursework, exams, late nights', icon: 'student' },
  { value: 'professional', title: 'Professional', detail: 'Full-time work or early career', icon: 'briefcase' },
  { value: 'freelancer', title: 'Freelancer', detail: 'Self-directed and remote', icon: 'laptop' },
];
