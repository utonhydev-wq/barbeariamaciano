import assert from 'node:assert/strict';
import test from 'node:test';
import {
  detectIOSPlatform,
  detectStandaloneDisplay,
  shouldAutoOpenBarberArea,
} from './pwaUtils';

test('shouldAutoOpenBarberArea detects ?area=barbeiro accurately', () => {
  assert.equal(shouldAutoOpenBarberArea('?area=barbeiro'), true);
  assert.equal(shouldAutoOpenBarberArea('?foo=1&area=BARBEIRO'), true);
  assert.equal(shouldAutoOpenBarberArea('?area=cliente'), false);
  assert.equal(shouldAutoOpenBarberArea(''), false);
});

test('detectIOSPlatform identifies iPhone, iPad, and iPadOS desktop UA', () => {
  assert.equal(
    detectIOSPlatform(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15'
    ),
    true
  );
  assert.equal(
    detectIOSPlatform(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      5
    ),
    true
  );
  assert.equal(
    detectIOSPlatform(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile'
    ),
    false
  );
  assert.equal(
    detectIOSPlatform(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      0
    ),
    false
  );
});

test('detectStandaloneDisplay detects installed PWA on Chromium and iOS Safari', () => {
  assert.equal(detectStandaloneDisplay(true, undefined), true);
  assert.equal(detectStandaloneDisplay(false, true), true);
  assert.equal(detectStandaloneDisplay(false, false), false);
  assert.equal(detectStandaloneDisplay(false, undefined), false);
});
