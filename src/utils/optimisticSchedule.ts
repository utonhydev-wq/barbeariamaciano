import type { DaySchedule, SlotIntervalMinutes } from '../types/booking';
import { generateTimeSlots, isValidTimeStr, sortUniqueSlots } from './bookingUtils';

/**
 * Pure 0ms optimistic schedule state transitions for instant tactile response
 * in the Barber Admin Panel while Firestore persistence runs in the background.
 */
export function applyOptimisticToggleSlot(
  schedule: DaySchedule,
  timeStr: string
): { nextSchedule: DaySchedule; wasBlocked: boolean } {
  const wasBlocked = schedule.blockedSlots.includes(timeStr);
  const nextOpen = sortUniqueSlots([...schedule.openSlots, timeStr]).slice(0, 40);
  const nextBlocked = wasBlocked
    ? schedule.blockedSlots.filter((t) => t !== timeStr)
    : sortUniqueSlots([...schedule.blockedSlots, timeStr]).slice(0, 40);

  return {
    wasBlocked,
    nextSchedule: {
      ...schedule,
      openSlots: nextOpen,
      blockedSlots: nextBlocked,
      isCustom: true,
    },
  };
}

export function applyOptimisticRemoveSlot(
  schedule: DaySchedule,
  timeStr: string
): DaySchedule {
  return {
    ...schedule,
    openSlots: schedule.openSlots.filter((t) => t !== timeStr),
    blockedSlots: schedule.blockedSlots.filter((t) => t !== timeStr),
    isCustom: true,
  };
}

export function applyOptimisticAddSlot(
  schedule: DaySchedule,
  timeStr: string
): DaySchedule | null {
  if (!isValidTimeStr(timeStr)) return null;
  return {
    ...schedule,
    openSlots: sortUniqueSlots([...schedule.openSlots, timeStr]).slice(0, 40),
    blockedSlots: schedule.blockedSlots.filter((t) => t !== timeStr),
    isCustom: true,
  };
}

export function applyOptimisticGenerateGrid(
  schedule: DaySchedule,
  intervalMinutes: SlotIntervalMinutes
): DaySchedule {
  const generated = generateTimeSlots(intervalMinutes, 9, 19);
  const retainedBlocked = schedule.blockedSlots.filter((t) => generated.includes(t));
  return {
    ...schedule,
    openSlots: generated,
    blockedSlots: retainedBlocked,
    isCustom: true,
  };
}
