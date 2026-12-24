import { useCallback, useEffect, useState } from 'react';
import { detectIOSPlatform, detectStandaloneDisplay } from '../utils/pwaUtils';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallOutcome = 'prompted-accepted' | 'prompted-dismissed' | 'ios-guide' | 'manual-guide';

export interface BarberPwaInstallState {
  isInstalled: boolean;
  isIOS: boolean;
  canPromptNative: boolean;
  triggerInstall: () => Promise<InstallOutcome>;
}

/**
 * Captures `beforeinstallprompt` and `appinstalled` globally at app root so the
 * install action is ready immediately inside the Barber Login Modal and Admin Panel
 * without ever showing an install banner to regular site customers.
 */
export function useBarberPwaInstall(): BarberPwaInstallState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
    const navStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone;
    return detectStandaloneDisplay(standaloneMedia, navStandalone);
  });
  const [isIOS, setIsIOS] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    return detectIOSPlatform(navigator.userAgent, navigator.maxTouchPoints);
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const syncStandalone = () => {
      const navStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone;
      setIsInstalled(detectStandaloneDisplay(mediaQuery.matches, navStandalone));
    };

    syncStandalone();
    setIsIOS(detectIOSPlatform(navigator.userAgent, navigator.maxTouchPoints));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery.addEventListener?.('change', syncStandalone);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener?.('change', syncStandalone);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<InstallOutcome> => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
          return 'prompted-accepted';
        }
        return 'prompted-dismissed';
      } catch {
        setDeferredPrompt(null);
      }
    }

    if (isIOS) {
      return 'ios-guide';
    }

    return 'manual-guide';
  }, [deferredPrompt, isIOS]);

  return {
    isInstalled,
    isIOS,
    canPromptNative: Boolean(deferredPrompt),
    triggerInstall,
  };
}
