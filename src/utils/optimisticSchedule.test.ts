import test from 'node:test';
import assert from 'node:assert/strict';
import type { DaySchedule } from '../types/booking';
import {
  applyOptimisticAddSlot,
  applyOptimisticGenerateGrid,
  applyOptimisticRemoveSlot,
  applyOptimisticToggleSlot,
} from './optimisticSchedule';

const BASE_SCHEDULE: DaySchedule = {
  date: '2026-12-23',
  openSlots: ['09:00', '09:30', '10:00'],
  blockedSlots: ['09:30'],
  isCustom: true,
};

test('applyOptimisticToggleSlot blocks an available slot immediately', () => {
  const { nextSchedule, wasBlocked } = applyOptimisticToggleSlot(BASE_SCHEDULE, '09:00');
  assert.equal(wasBlocked, false);
  assert.deepEqual(nextSchedule.blockedSlots, ['09:00', '09:30']);
  assert.deepEqual(BASE_SCHEDULE.blockedSlots, ['09:30']); // immutable
});

test('applyOptimisticToggleSlot unblocks a blocked slot immediately', () => {
  const { nextSchedule, wasBlocked } = applyOptimisticToggleSlot(BASE_SCHEDULE, '09:30');
  assert.equal(wasBlocked, true);
  assert.deepEqual(nextSchedule.blockedSlots, []);
});

test('applyOptimisticRemoveSlot removes slot from both openSlots and blockedSlots', () => {
  const next = applyOptimisticRemoveSlot(BASE_SCHEDULE, '09:30');
  assert.deepEqual(next.openSlots, ['09:00', '10:00']);
  assert.deepEqual(next.blockedSlots, []);
});

test('applyOptimisticAddSlot inserts sorted unique slot and clears block if previously blocked', () => {
  const next = applyOptimisticAddSlot(BASE_SCHEDULE, '09:15');
  assert.ok(next);
  assert.deepEqual(next.openSlots, ['09:00', '09:15', '09:30', '10:00']);

  const invalid = applyOptimisticAddSlot(BASE_SCHEDULE, '99:99');
  assert.equal(invalid, null);
});

test('applyOptimisticGenerateGrid replaces openSlots with generated interval and retains matching blocks', () => {
  const next = applyOptimisticGenerateGrid(
    { date: '2026-12-23', openSlots: ['09:00', '09:30', '10:00'], blockedSlots: ['09:30', '10:00'], isCustom: true },
    60
  );
  assert.equal(next.openSlots[0], '09:00');
  assert.equal(next.openSlots[next.openSlots.length - 1], '18:00');
  assert.deepEqual(next.blockedSlots, ['10:00']); // 09:30 dropped because not on 60m grid
});
