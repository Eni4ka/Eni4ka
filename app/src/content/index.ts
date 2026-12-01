import type { Playbook } from '../domain/types';
import { aggressionStopAndReplace, shynessSmallSteps, tantrumsCalmContainer } from './playbooks/emotions';
import { choresContribution, homeworkPlanThenWork, screensSoftLanding } from './playbooks/habits';
import { bedtimeRitualPass, listeningOneClearRequest, morningPictureRoutine } from './playbooks/routines';
import { siblingsMediatorNotJudge, siblingsWhoseTurn } from './playbooks/siblings';

export { SITUATIONS, getSituation } from './situations';

export const PLAYBOOKS: Playbook[] = [
  tantrumsCalmContainer,
  siblingsMediatorNotJudge,
  siblingsWhoseTurn,
  listeningOneClearRequest,
  morningPictureRoutine,
  bedtimeRitualPass,
  screensSoftLanding,
  homeworkPlanThenWork,
  choresContribution,
  aggressionStopAndReplace,
  shynessSmallSteps,
];

export function getPlaybook(id: string): Playbook | undefined {
  return PLAYBOOKS.find((p) => p.id === id);
}

export function playbooksForSituation(situationId: string): Playbook[] {
  return PLAYBOOKS.filter((p) => p.situationId === situationId);
}

/** Short situation names for tiles and labels. */
export const SHORT_SITUATION: Record<string, string> = {
  tantrums: 'Истерики',
  siblings: 'Ссоры детей',
  listening: 'Не слушается',
  morning: 'Утренние сборы',
  bedtime: 'Укладывание',
  screens: 'Гаджеты',
  homework: 'Уроки',
  chores: 'Уборка',
  aggression: 'Дерётся, кусается',
  shyness: 'Страх нового',
};
