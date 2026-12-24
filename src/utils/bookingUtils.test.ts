import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingWhatsAppUrl,
  computeDayKpis,
  createDefaultDaySchedule,
  formatBrazilianPhone,
  formatDateBr,
  formatPendingAlertText,
  generateTimeSlots,
  getSelectableSlotsForClient,
  getUpcomingBusinessDays,
  isAuthorizedAdminEmail,
  isSundayDateKey,
  normalizeTimeInput,
} from './bookingUtils';
import type { Appointment } from '../types/booking';

test('formatDateBr formats YYYY-MM-DD into Brazilian DD/MM/YYYY', () => {
  assert.equal(formatDateBr('2026-12-23'), '23/12/2026');
  assert.equal(formatDateBr('2026-01-05'), '05/01/2026');
});

test('isSundayDateKey blocks Sundays and allows Monday-Saturday', () => {
  // 2026-12-27 is a Sunday; 2026-12-26 is Saturday; 2026-12-28 is Monday
  assert.equal(isSundayDateKey('2026-12-27'), true);
  assert.equal(isSundayDateKey('2026-12-26'), false);
  assert.equal(isSundayDateKey('2026-12-28'), false);
});

test('getUpcomingBusinessDays never includes Sundays', () => {
  const days = getUpcomingBusinessDays(14, new Date('2026-12-23T15:00:00Z'));
  assert.equal(days.length, 14);
  for (const d of days) {
    assert.equal(isSundayDateKey(d.dateKey), false);
  }
});

test('generateTimeSlots produces exact intervals between 09:00 and 19:00', () => {
  const slots30 = generateTimeSlots(30, 9, 19);
  assert.equal(slots30[0], '09:00');
  assert.equal(slots30[slots30.length - 1], '18:30');
  assert.equal(slots30.length, 20);

  const slots45 = generateTimeSlots(45, 9, 19);
  assert.equal(slots45[0], '09:00');
  assert.equal(slots45[1], '09:45');
  assert.equal(slots45[slots45.length - 1], '18:45');
});

test('getSelectableSlotsForClient hides blocked slots and past slots on today', () => {
  // 2026-12-23 14:15 BRT == 17:15 UTC
  const now = new Date('2026-12-23T17:15:00Z');
  const schedule = {
    date: '2026-12-23',
    openSlots: ['09:00', '14:00', '14:30', '15:00', '16:00'],
    blockedSlots: ['15:00'],
    isCustom: true,
  };

  const selectable = getSelectableSlotsForClient(schedule, now);
  assert.deepEqual(selectable, ['14:30', '16:00']);
});

test('getSelectableSlotsForClient returns empty array on Sunday', () => {
  const schedule = createDefaultDaySchedule('2026-12-27');
  assert.deepEqual(getSelectableSlotsForClient(schedule), []);
});

test('formatBrazilianPhone formats 10-digit and 11-digit phones cleanly', () => {
  assert.equal(formatBrazilianPhone('81999432152'), '(81) 99943-2152');
  assert.equal(formatBrazilianPhone('8133445566'), '(81) 3344-5566');
  assert.equal(formatBrazilianPhone(''), '');
});

test('normalizeTimeInput accepts HH:MM and compact digits', () => {
  assert.equal(normalizeTimeInput('09:30'), '09:30');
  assert.equal(normalizeTimeInput('930'), '09:30');
  assert.equal(normalizeTimeInput('1445'), '14:45');
  assert.equal(normalizeTimeInput('25:99'), null);
});

test('buildBookingWhatsAppUrl encodes client name, service, BR date, time and notes', () => {
  const url = buildBookingWhatsAppUrl({
    clientName: 'Carlos Silva',
    clientPhone: '(81) 98888-7777',
    serviceName: 'Degradê Navalhado',
    date: '2026-12-24',
    time: '15:30',
    notes: 'Baixo na lateral',
  });

  assert.ok(url.startsWith('https://wa.me/5581999432152?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /Carlos Silva/);
  assert.match(decoded, /Degradê Navalhado/);
  assert.match(decoded, /24\/12\/2026/);
  assert.match(decoded, /15:30/);
  assert.match(decoded, /Baixo na lateral/);
});

test('computeDayKpis counts available, confirmed, pending, and completed accurately', () => {
  const now = new Date('2026-12-23T11:00:00Z'); // 08:00 BRT
  const schedule = {
    date: '2026-12-23',
    openSlots: ['09:00', '10:00', '11:00', '14:00'],
    blockedSlots: ['10:00'],
    isCustom: true,
  };
  const appointments: Appointment[] = [
    {
      id: '1',
      clientName: 'João',
      clientPhone: '',
      serviceName: 'Degradê',
      date: '2026-12-23',
      time: '09:00',
      notes: '',
      status: 'pending',
      source: 'client',
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: '2',
      clientName: 'Pedro',
      clientPhone: '',
      serviceName: 'Navalhado',
      date: '2026-12-23',
      time: '10:00',
      notes: '',
      status: 'confirmed',
      source: 'barber',
      createdAtMs: 2,
      updatedAtMs: 2,
    },
    {
      id: '3',
      clientName: 'Lucas',
      clientPhone: '',
      serviceName: 'Barba',
      date: '2026-12-23',
      time: '11:00',
      notes: '',
      status: 'completed',
      source: 'barber',
      createdAtMs: 3,
      updatedAtMs: 3,
    },
  ];

  const kpis = computeDayKpis(schedule, appointments, now);
  assert.deepEqual(kpis, {
    availableCount: 3,
    confirmedCount: 1,
    pendingCount: 1,
    completedCount: 1,
  });
});

test('formatPendingAlertText suppresses banner at 0 and handles singular/plural', () => {
  assert.equal(formatPendingAlertText(0), null);
  assert.equal(
    formatPendingAlertText(1),
    'Você tem 1 agendamento pendente de confirmação.'
  );
  assert.equal(
    formatPendingAlertText(3),
    'Você tem 3 agendamentos pendentes de confirmação.'
  );
});

test('isAuthorizedAdminEmail authorizes barbeariamaciano@gmail.com and rejects unknown emails', () => {
  assert.equal(isAuthorizedAdminEmail('barbeariamaciano@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('  BarbeariaMaciano@GMAIL.com  '), true);
  assert.equal(isAuthorizedAdminEmail('utonhy.dev@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('cliente@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail(''), false);
  assert.equal(isAuthorizedAdminEmail(null), false);
});
