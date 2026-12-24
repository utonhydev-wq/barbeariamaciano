import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUICK_CHIPS,
  generateAssistantReply,
  isBookingIntent,
  matchDateFromText,
  matchServiceFromText,
  normalizeText,
} from './assistantEngine';
import { getBusinessStatus } from './businessHours';

const openStatus = getBusinessStatus(new Date('2026-06-01T14:00:00Z')); // Mon 11:00 BRT
const closedSunday = getBusinessStatus(new Date('2026-06-07T14:00:00Z')); // Sun 11:00 BRT

test('normalizeText strips accents and lowercases cleanly', () => {
  assert.equal(normalizeText('Inscrição e Horários — Básico!'), 'inscricao e horarios — basico!');
});

test('answers course pricing with all 4 levels', () => {
  const reply = generateAssistantReply('Quais são os valores dos cursos?', openStatus);
  assert.match(reply.text, /R\$ 350/);
  assert.match(reply.text, /R\$ 550/);
  assert.match(reply.text, /R\$ 750/);
  assert.match(reply.text, /R\$ 950/);
  assert.equal(reply.action?.variant, 'whatsapp');
});

test('answers complete course 30h query accurately', () => {
  const reply = generateAssistantReply('Curso Completo 30h', openStatus);
  assert.match(reply.text, /12 aulas/);
  assert.match(reply.text, /30 horas/);
  assert.match(reply.text, /Barba e Sobrancelha/);
  assert.match(reply.text, /Sorteio do Kit/);
});

test('connects live open and closed status dynamically on hours/location queries', () => {
  const openReply = generateAssistantReply('Vocês estão abertos agora?', openStatus);
  assert.match(openReply.text, /Aberto agora • Fecha às 19:00/);
  assert.match(openReply.text, /R\. São Bento, 106/);
  assert.equal(openReply.action?.variant, 'maps');

  const closedReply = generateAssistantReply('Qual o horário de funcionamento?', closedSunday);
  assert.match(closedReply.text, /Fechado agora • Abre segunda às 09:00/);
});

test('answers installment and bonus queries with direct WhatsApp CTA', () => {
  const cardReply = generateAssistantReply('Posso parcelar no cartão?', openStatus);
  assert.match(cardReply.text, /parcelar.*cartão/i);
  assert.equal(cardReply.action?.variant, 'whatsapp');

  const kitReply = generateAssistantReply('Como funciona o sorteio do kit?', openStatus);
  assert.match(kitReply.text, /Máquina sem Fio/);
});

test('answers Google review and Instagram queries with official links', () => {
  const reviewReply = generateAssistantReply('Quero avaliar no Google', openStatus);
  assert.equal(reviewReply.action?.variant, 'review');
  assert.match(reviewReply.action?.href ?? '', /ChIJKc98wOXhqgcREF0loPdoa8w/);

  const instaReply = generateAssistantReply('Qual o instagram de vocês?', openStatus);
  assert.equal(instaReply.action?.variant, 'instagram');
  assert.match(instaReply.action?.href ?? '', /barbearia_maciano2002/);
});

test('QUICK_CHIPS includes Agendar Corte and expected 4 shortcuts', () => {
  assert.deepEqual([...QUICK_CHIPS], [
    'Agendar Corte',
    'Valores dos Cursos',
    'Local e Horários',
    'Fazer Inscrição',
  ]);
});

test('isBookingIntent detects haircut booking queries without triggering on course queries', () => {
  assert.equal(isBookingIntent('Agendar Corte'), true);
  assert.equal(isBookingIntent('Quero cortar o cabelo hoje'), true);
  assert.equal(isBookingIntent('Tem vaga hoje?'), true);
  assert.equal(isBookingIntent('Qual horário disponível amanhã?'), true);
  assert.equal(isBookingIntent('Marcar corte'), true);
  assert.equal(isBookingIntent('Quero garantir minha vaga no curso completo'), false);
  assert.equal(isBookingIntent('Valores dos Cursos'), false);
});

test('matchServiceFromText matches longest/exact service ignoring accents', () => {
  const list = ['Corte Social', 'Degradê', 'Barba', 'Corte + Barba'];
  assert.equal(matchServiceFromText('degrade', list), 'Degradê');
  assert.equal(matchServiceFromText('quero corte + barba', list), 'Corte + Barba');
  assert.equal(matchServiceFromText('social', list), 'Corte Social');
  assert.equal(matchServiceFromText('qualquer outra coisa', list), null);
});

test('matchDateFromText matches hoje, amanhã, DD/MM, and weekdays', () => {
  const days = [
    { dateKey: '2026-12-23', labelBr: '23/12/2026', weekdayShort: 'Qua', relativeTag: 'Hoje' },
    { dateKey: '2026-12-24', labelBr: '24/12/2026', weekdayShort: 'Qui', relativeTag: 'Amanhã' },
    { dateKey: '2026-12-25', labelBr: '25/12/2026', weekdayShort: 'Sex', relativeTag: null },
  ];
  assert.equal(matchDateFromText('hoje', days)?.dateKey, '2026-12-23');
  assert.equal(matchDateFromText('amanhã', days)?.dateKey, '2026-12-24');
  assert.equal(matchDateFromText('dia 25/12', days)?.dateKey, '2026-12-25');
  assert.equal(matchDateFromText('sexta', days)?.dateKey, '2026-12-25');
});
