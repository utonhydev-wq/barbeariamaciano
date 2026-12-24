import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pauseOtherMediaElements,
  resolveTabVisibilityTransition,
  resolveViewportVisibilityTransition,
} from './videoPlaybackPolicy';

test('auto-pauses and remembers playback when leaving viewport while playing', () => {
  const result = resolveViewportVisibilityTransition({
    isIntersecting: false,
    isCurrentlyPlaying: true,
    isEnded: false,
    wasPlayingBeforeHide: false,
    isDocumentHidden: false,
    isFullscreen: false,
    hasLoadedSource: true,
  });

  assert.deepEqual(result, {
    action: 'pause',
    nextWasPlayingBeforeHide: true,
  });
});

test('auto-resumes when returning to viewport after viewport auto-pause', () => {
  const result = resolveViewportVisibilityTransition({
    isIntersecting: true,
    isCurrentlyPlaying: false,
    isEnded: false,
    wasPlayingBeforeHide: true,
    isDocumentHidden: false,
    isFullscreen: false,
    hasLoadedSource: true,
  });

  assert.deepEqual(result, {
    action: 'resume',
    nextWasPlayingBeforeHide: false,
  });
});

test('respects manual pause when scrolling out and back into viewport', () => {
  const onLeave = resolveViewportVisibilityTransition({
    isIntersecting: false,
    isCurrentlyPlaying: false,
    isEnded: false,
    wasPlayingBeforeHide: false,
    isDocumentHidden: false,
    isFullscreen: false,
    hasLoadedSource: true,
  });
  assert.deepEqual(onLeave, {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  });

  const onReturn = resolveViewportVisibilityTransition({
    isIntersecting: true,
    isCurrentlyPlaying: false,
    isEnded: false,
    wasPlayingBeforeHide: onLeave.nextWasPlayingBeforeHide,
    isDocumentHidden: false,
    isFullscreen: false,
    hasLoadedSource: true,
  });
  assert.deepEqual(onReturn, {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  });
});

test('does not auto-pause while fullscreen is active', () => {
  const result = resolveViewportVisibilityTransition({
    isIntersecting: false,
    isCurrentlyPlaying: true,
    isEnded: false,
    wasPlayingBeforeHide: false,
    isDocumentHidden: false,
    isFullscreen: true,
    hasLoadedSource: true,
  });

  assert.deepEqual(result, {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  });
});

test('does not auto-resume if video source has not been loaded on demand yet', () => {
  const result = resolveViewportVisibilityTransition({
    isIntersecting: true,
    isCurrentlyPlaying: false,
    isEnded: false,
    wasPlayingBeforeHide: true,
    isDocumentHidden: false,
    isFullscreen: false,
    hasLoadedSource: false,
  });

  assert.deepEqual(result, {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  });
});

test('pauses immediately when document becomes hidden (tab switch or screen lock)', () => {
  const hiddenPlaying = resolveTabVisibilityTransition({
    isDocumentHidden: true,
    isCurrentlyPlaying: true,
    isEnded: false,
  });
  assert.deepEqual(hiddenPlaying, {
    action: 'pause',
    nextWasPlayingBeforeHide: false,
  });

  const hiddenPaused = resolveTabVisibilityTransition({
    isDocumentHidden: true,
    isCurrentlyPlaying: false,
    isEnded: false,
  });
  assert.deepEqual(hiddenPaused, {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  });
});

test('pauseOtherMediaElements pauses all other playing videos without pausing active video', () => {
  const active = { paused: false, pauseCalls: 0, pause() { this.paused = true; this.pauseCalls++; } };
  const otherPlaying = { paused: false, pauseCalls: 0, pause() { this.paused = true; this.pauseCalls++; } };
  const otherPaused = { paused: true, pauseCalls: 0, pause() { this.paused = true; this.pauseCalls++; } };

  const count = pauseOtherMediaElements([active, otherPlaying, otherPaused], active);

  assert.equal(count, 1);
  assert.equal(active.paused, false);
  assert.equal(active.pauseCalls, 0);
  assert.equal(otherPlaying.paused, true);
  assert.equal(otherPlaying.pauseCalls, 1);
  assert.equal(otherPaused.pauseCalls, 0);
});
