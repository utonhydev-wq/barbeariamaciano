import test from 'node:test';
import assert from 'node:assert/strict';
import { getBusinessStatus } from './businessHours';

// America/Sao_Paulo is UTC-3 (no DST in Brazil since 2019).
// So 09:00 BRT = 12:00 UTC, 19:00 BRT = 22:00 UTC.

test('Monday at 09:00 BRT is open and closes at 19:00', () => {
  // 2026-06-01 is a Monday
  const status = getBusinessStatus(new Date('2026-06-01T12:00:00Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.compactLabel, 'Aberto');
  assert.equal(status.fullLabel, 'Aberto agora • Fecha às 19:00');
});

test('Wednesday at 18:59 BRT is still open', () => {
  // 2026-06-03 is a Wednesday
  const status = getBusinessStatus(new Date('2026-06-03T21:59:00Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.compactLabel, 'Aberto');
});

test('Wednesday at 19:00 BRT is closed and opens tomorrow at 09:00', () => {
  const status = getBusinessStatus(new Date('2026-06-03T22:00:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.compactLabel, 'Fechado');
  assert.equal(status.fullLabel, 'Fechado agora • Abre amanhã às 09:00');
});

test('Tuesday at 08:30 BRT is closed and opens today at 09:00', () => {
  // 2026-06-02 is a Tuesday
  const status = getBusinessStatus(new Date('2026-06-02T11:30:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.fullLabel, 'Fechado agora • Abre hoje às 09:00');
});

test('Saturday at 15:00 BRT is open', () => {
  // 2026-06-06 is a Saturday
  const status = getBusinessStatus(new Date('2026-06-06T18:00:00Z'));
  assert.equal(status.isOpen, true);
  assert.equal(status.fullLabel, 'Aberto agora • Fecha às 19:00');
});

test('Saturday at 19:05 BRT is closed and opens Monday at 09:00', () => {
  const status = getBusinessStatus(new Date('2026-06-06T22:05:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.fullLabel, 'Fechado agora • Abre segunda às 09:00');
});

test('Sunday at 13:00 BRT is closed and opens Monday at 09:00', () => {
  // 2026-06-07 is a Sunday
  const status = getBusinessStatus(new Date('2026-06-07T16:00:00Z'));
  assert.equal(status.isOpen, false);
  assert.equal(status.compactLabel, 'Fechado');
  assert.equal(status.fullLabel, 'Fechado agora • Abre segunda às 09:00');
});
