export interface ViewportVisibilityInput {
  isIntersecting: boolean;
  isCurrentlyPlaying: boolean;
  isEnded: boolean;
  wasPlayingBeforeHide: boolean;
  isDocumentHidden: boolean;
  isFullscreen: boolean;
  hasLoadedSource: boolean;
}

export interface ViewportVisibilityDecision {
  action: 'pause' | 'resume' | 'none';
  nextWasPlayingBeforeHide: boolean;
}

/**
 * Pure state-transition rule for IntersectionObserver auto-pause and auto-resume.
 * - Leaving viewport while playing: pause immediately and remember to resume on return.
 * - Leaving viewport while manually paused: do nothing and keep manual pause respected.
 * - Returning to viewport: resume only if auto-paused previously, tab is visible, and src is loaded.
 * - Fullscreen active: never auto-pause due to transient observer callbacks.
 */
export function resolveViewportVisibilityTransition(
  input: ViewportVisibilityInput
): ViewportVisibilityDecision {
  if (input.isFullscreen) {
    return {
      action: 'none',
      nextWasPlayingBeforeHide: input.wasPlayingBeforeHide,
    };
  }

  if (!input.isIntersecting) {
    if (input.isCurrentlyPlaying && !input.isEnded) {
      return {
        action: 'pause',
        nextWasPlayingBeforeHide: true,
      };
    }
    return {
      action: 'none',
      nextWasPlayingBeforeHide: input.wasPlayingBeforeHide,
    };
  }

  // Re-entered viewport
  if (
    input.wasPlayingBeforeHide &&
    !input.isDocumentHidden &&
    !input.isCurrentlyPlaying &&
    !input.isEnded &&
    input.hasLoadedSource
  ) {
    return {
      action: 'resume',
      nextWasPlayingBeforeHide: false,
    };
  }

  return {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  };
}

export interface TabVisibilityInput {
  isDocumentHidden: boolean;
  isCurrentlyPlaying: boolean;
  isEnded: boolean;
}

export interface TabVisibilityDecision {
  action: 'pause' | 'none';
  nextWasPlayingBeforeHide: boolean;
}

/**
 * When the visitor switches tabs or locks the phone screen, pause immediately
 * to stop buffering/CPU usage and prevent unexpected playback later.
 */
export function resolveTabVisibilityTransition(
  input: TabVisibilityInput
): TabVisibilityDecision {
  if (input.isDocumentHidden && input.isCurrentlyPlaying && !input.isEnded) {
    return {
      action: 'pause',
      nextWasPlayingBeforeHide: false,
    };
  }
  return {
    action: 'none',
    nextWasPlayingBeforeHide: false,
  };
}

export interface PausableMediaLike {
  paused: boolean;
  pause: () => void;
}

/**
 * Pauses every other playing <video> element on the page when one starts playing.
 */
export function pauseOtherMediaElements<T extends PausableMediaLike>(
  allMedia: Iterable<T>,
  activeMedia: T | null
): number {
  let pausedCount = 0;
  for (const media of allMedia) {
    if (media !== activeMedia && !media.paused) {
      media.pause();
      pausedCount += 1;
    }
  }
  return pausedCount;
}
