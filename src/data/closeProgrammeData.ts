import { CLOSE_PHASES, TASKS_PHASE_1_TO_3 } from './closeProgrammePhases1to3';
import { TASKS_PHASE_4_TO_7 } from './closeProgrammePhases4to7';
import { CloseTask } from '../types';

export { CLOSE_PHASES };

export const CLOSE_TASKS: CloseTask[] = [
  ...TASKS_PHASE_1_TO_3,
  ...TASKS_PHASE_4_TO_7,
];

export function getTasksByPhase(phaseId: number): CloseTask[] {
  return CLOSE_TASKS.filter((task) => task.phaseId === phaseId);
}
