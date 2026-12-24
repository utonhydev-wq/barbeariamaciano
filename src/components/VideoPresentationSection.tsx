import { type ChangeEvent, type MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';
import {
  pauseOtherMediaElements,
  resolveTabVisibilityTransition,
  resolveViewportVisibilityTransition,
} from '../utils/videoPlaybackPolicy';
import { CheckMarkIcon, CornerFlourishes, InstagramIcon, WhatsAppIcon } from './Icons';

const PLAYBACK_SPEEDS = [1, 2, 3] as const;
type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];
const CONTROLS_HIDE_DELAY_MS = 1500;
const VIEWPORT_VISIBILITY_THRESHOLD = 0.35;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const VIDEO_HIGHLIGHTS = [
  {
    title: 'Oportunidade real de independência financeira',
    detail:
      'Ideal para jovens, iniciantes, pais que buscam uma profissão sólida para os filhos e quem deseja ser microempresário — começando inclusive de casa.',
  },
  {
    title: 'Ensino teórico e prático com mentoria gratuita',
    detail:
      'Acompanhamento de perto na bancada com Adriano Maciano para você dominar ferramentas, simetrias e os cortes mais pedidos do mercado.',
  },
  {
    title: 'Pagamento facilitado no cartão',
    detail:
      'Possibilidade de parcelar o curso no cartão de crédito para começar a sua formação profissional sem travar o orçamento.',
  },
] as const;

export function VideoPresentationSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const isScrubbingRef = useRef(false);
  const hasLoadedSrcRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const isFullscreenRef = useRef(false);
  const playbackRateRef = useRef<PlaybackSpeed>(1);

  const [hasRequestedPlay, setHasRequestedPlay] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<PlaybackSpeed>(1);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearHideTimer();
    if (!isScrubbingRef.current) {
      hideTimerRef.current = window.setTimeout(() => {
        setShowControls(false);
        hideTimerRef.current = null;
      }, CONTROLS_HIDE_DELAY_MS);
    }
  }, [clearHideTimer]);

  const attachVideoSourceOnDemand = useCallback((video: HTMLVideoElement) => {
    if (!hasLoadedSrcRef.current) {
      video.src = BRAND.videoSrc;
      hasLoadedSrcRef.current = true;
      setHasRequestedPlay(true);
    }
  }, []);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  useEffect(() => {
    type WebkitDoc = Document & { webkitFullscreenElement?: Element | null };
    const syncFullscreen = () => {
      const doc = document as WebkitDoc;
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      isFullscreenRef.current = active;
      setIsFullscreen(active);
    };

    const videoEl = videoRef.current;
    const onWebkitBegin = () => {
      isFullscreenRef.current = true;
      setIsFullscreen(true);
    };
    const onWebkitEnd = () => {
      isFullscreenRef.current = false;
      setIsFullscreen(false);
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    videoEl?.addEventListener('webkitbeginfullscreen', onWebkitBegin);
    videoEl?.addEventListener('webkitendfullscreen', onWebkitEnd);

    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      videoEl?.removeEventListener('webkitbeginfullscreen', onWebkitBegin);
      videoEl?.removeEventListener('webkitendfullscreen', onWebkitEnd);
    };
  }, []);

  // Auto-pause when scrolled out of viewport (saves bandwidth/buffering/CPU) & resume only if it was playing
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const video = videoRef.current;
        if (!entry || !video) return;

        const decision = resolveViewportVisibilityTransition({
          isIntersecting: entry.isIntersecting,
          isCurrentlyPlaying: !video.paused && !video.ended,
          isEnded: video.ended,
          wasPlayingBeforeHide: wasPlayingBeforeHideRef.current,
          isDocumentHidden: document.hidden,
          isFullscreen: isFullscreenRef.current,
          hasLoadedSource: hasLoadedSrcRef.current,
        });

        wasPlayingBeforeHideRef.current = decision.nextWasPlayingBeforeHide;

        if (decision.action === 'pause') {
          video.pause();
        } else if (decision.action === 'resume') {
          pauseOtherMediaElements(document.querySelectorAll('video'), video);
          video.playbackRate = playbackRateRef.current;
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {
              setIsPlaying(false);
              clearHideTimer();
              setShowControls(true);
            });
          }
        }
      },
      { threshold: VIEWPORT_VISIBILITY_THRESHOLD }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [clearHideTimer]);

  // Auto-pause when visitor switches browser tab or locks mobile screen
  useEffect(() => {
    const handleVisibilityChange = () => {
      const video = videoRef.current;
      if (!video) return;

      const decision = resolveTabVisibilityTransition({
        isDocumentHidden: document.hidden,
        isCurrentlyPlaying: !video.paused && !video.ended,
        isEnded: video.ended,
      });

      wasPlayingBeforeHideRef.current = decision.nextWasPlayingBeforeHide;

      if (decision.action === 'pause') {
        video.pause();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      wasPlayingBeforeHideRef.current = false;
      attachVideoSourceOnDemand(video);
      pauseOtherMediaElements(document.querySelectorAll('video'), video);
      video.muted = isMuted;
      video.playbackRate = playbackRateRef.current;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setIsPlaying(false);
          clearHideTimer();
          setShowControls(true);
        });
      }
    } else {
      // Explicit manual pause — must not auto-resume when scrolling back into view
      wasPlayingBeforeHideRef.current = false;
      video.pause();
    }
  };

  const handleSeek = (e: ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    setShowControls(true);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
    if (isPlaying && !isScrubbingRef.current) {
      resetHideTimer();
    }
  };

  const handleScrubStart = () => {
    isScrubbingRef.current = true;
    clearHideTimer();
    setShowControls(true);
  };

  const handleScrubEnd = () => {
    isScrubbingRef.current = false;
    if (isPlaying) {
      resetHideTimer();
    }
  };

  const handleSpeedChange = (speed: PlaybackSpeed) => {
    playbackRateRef.current = speed;
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    if (isPlaying) {
      resetHideTimer();
    }
  };

  const toggleMute = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (isPlaying) {
      resetHideTimer();
    }
  };

  const toggleFullscreen = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    type WebkitDocument = Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    type WebkitContainer = HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    type WebkitVideo = HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    };

    const doc = document as WebkitDocument;
    const container = containerRef.current as WebkitContainer | null;
    const video = videoRef.current as WebkitVideo | null;
    const activeFullscreen = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);

    if (!activeFullscreen) {
      if (container?.requestFullscreen) {
        Promise.resolve(container.requestFullscreen()).catch(() => {});
      } else if (container?.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        attachVideoSourceOnDemand(video);
        video.webkitEnterFullscreen();
      }
    } else if (document.exitFullscreen) {
      Promise.resolve(document.exitFullscreen()).catch(() => {});
    } else if (doc.webkitExitFullscreen) {
      doc.webkitExitFullscreen();
    }

    if (isPlaying) {
      resetHideTimer();
    }
  };

  const handlePlayerMouseMove = () => {
    if (isPlaying) {
      resetHideTimer();
    }
  };

  const handlePlayerMouseLeave = () => {
    if (isPlaying && !isScrubbingRef.current) {
      clearHideTimer();
      setShowControls(false);
    }
  };

  const controlsVisible = !isPlaying || showControls;
  const progressPercent = duration > 0 ? Math.min(Math.max((currentTime / duration) * 100, 0), 100) : 0;

  const whatsappVideoHref = buildWhatsAppUrl(
    'Olá Adriano! Assisti à sua apresentação no site da Barbearia Maciano e gostaria de tirar algumas dúvidas sobre o curso de barbeiro.'
  );

  return (
    <section
      id="apresentacao"
      className="scroll-mt-20 relative border-t border-[#D4A853]/[0.14] bg-[#16120E] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Video Column — Vertical 9:16 custom player without native controls */}
          <div className="reveal-item flex flex-col items-center min-w-0">
            <div className="relative w-full max-w-[330px] rounded-2xl border border-[#D4A853]/30 bg-[#1B1612] p-2">
              <div
                ref={containerRef}
                onMouseMove={handlePlayerMouseMove}
                onMouseLeave={handlePlayerMouseLeave}
                className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#120F0C] select-none"
              >
                <video
                  ref={videoRef}
                  poster={hasRequestedPlay ? BRAND.videoPosterSrc : undefined}
                  playsInline
                  preload="none"
                  onClick={togglePlayback}
                  onPlay={(e) => {
                    wasPlayingBeforeHideRef.current = false;
                    pauseOtherMediaElements(document.querySelectorAll('video'), e.currentTarget);
                    setIsPlaying(true);
                    resetHideTimer();
                  }}
                  onPause={() => {
                    setIsPlaying(false);
                    clearHideTimer();
                    setShowControls(true);
                  }}
                  onEnded={() => {
                    wasPlayingBeforeHideRef.current = false;
                    setIsPlaying(false);
                    clearHideTimer();
                    setShowControls(true);
                    if (videoRef.current) {
                      setCurrentTime(videoRef.current.duration || 0);
                    }
                  }}
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    setDuration(vid.duration || 0);
                    setIsMuted(vid.muted);
                    vid.playbackRate = playbackRateRef.current;
                  }}
                  onVolumeChange={(e) => {
                    const vid = e.currentTarget;
                    setIsMuted(vid.muted || vid.volume === 0);
                  }}
                  onTimeUpdate={(e) => {
                    setCurrentTime(e.currentTarget.currentTime);
                  }}
                  aria-label="Apresentação do curso de barbeiro com Adriano Maciano"
                  className={`h-full w-full cursor-pointer ${
                    isFullscreen ? 'object-contain' : 'object-cover'
                  }`}
                >
                  Seu navegador não suporta a reprodução de vídeo HTML5.
                </video>

                {/* Lightweight Lazy Poster Facade — prevents any .mp4 download until visitor clicks Play */}
                {!hasRequestedPlay && (
                  <img
                    src={BRAND.videoPosterSrc}
                    alt="Capa da apresentação do curso de barbeiro com Adriano Maciano"
                    loading="lazy"
                    decoding="async"
                    onClick={togglePlayback}
                    className={`absolute inset-0 z-[5] h-full w-full cursor-pointer ${
                      isFullscreen ? 'object-contain' : 'object-cover'
                    }`}
                  />
                )}

                {/* Top-Right Vertical Controls Stack: Mute/Audio + Fullscreen */}
                <div
                  data-testid="video-top-controls"
                  className={`absolute top-3 right-3 z-30 flex flex-col items-center gap-2 transition-[opacity,transform] duration-300 ${
                    controlsVisible
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <button
                    type="button"
                    onClick={toggleMute}
                    onPointerDown={(e) => e.stopPropagation()}
                    aria-label={isMuted ? 'Ativar som' : 'Silenciar vídeo'}
                    aria-pressed={isMuted}
                    className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[#D4A853]/70 bg-[#120F0C]/75 text-[#F8F5EF] transition-[opacity,transform,border-color,color] duration-200 hover:border-[#D4A853] hover:text-[#D4A853] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                  >
                    {isMuted ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5" />
                        <line x1="21" y1="9" x2="15" y2="15" />
                        <line x1="15" y1="9" x2="21" y2="15" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5" />
                        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                        <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    onPointerDown={(e) => e.stopPropagation()}
                    aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                    aria-pressed={isFullscreen}
                    className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[#D4A853]/70 bg-[#120F0C]/75 text-[#F8F5EF] transition-[opacity,transform,border-color,color] duration-200 hover:border-[#D4A853] hover:text-[#D4A853] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                  >
                    {isFullscreen ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                        <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                        <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                        <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-5 w-5"
                      >
                        <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                        <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                        <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                        <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Localized subtle radial scrim only behind the center button when paused */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(18,16,14,0.4)_0%,transparent_44%)] transition-opacity duration-200 ${
                    isPlaying ? 'opacity-0' : 'opacity-100'
                  }`}
                />

                {/* Geometric Center Play/Pause Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlayback();
                  }}
                  aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                  aria-pressed={isPlaying}
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex h-16 w-16 sm:h-20 sm:w-20 cursor-pointer items-center justify-center rounded-full border-2 border-[#D4A853] bg-[#120F0C]/75 text-[#D4A853] shadow-[0_8px_28px_rgba(0,0,0,0.65)] transition-[opacity,transform] duration-300 hover:scale-105 active:scale-95 focus-visible:opacity-100 focus-visible:pointer-events-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4A853] ${
                    controlsVisible
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {isPlaying ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className="h-7 w-7 sm:h-8 sm:w-8"
                    >
                      <rect x="6.5" y="5" width="3.8" height="14" rx="1" />
                      <rect x="13.7" y="5" width="3.8" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className="h-7 w-7 sm:h-8 sm:w-8 translate-x-0.5"
                    >
                      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  )}
                </button>

                {/* Minimalist Custom Bottom Controls Bar (Time + Seek + 1x / 2x / 3x Speed) */}
                <div
                  data-testid="video-bottom-controls"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#120F0C]/90 via-[#120F0C]/55 to-transparent px-3.5 pt-8 pb-3 transition-[opacity,transform] duration-300 ${
                    controlsVisible
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  {/* Interactive Gold Progress / Seek Slider */}
                  <div className="relative flex h-6 items-center">
                    <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-[#D4A853]"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#120F0C] bg-[#D4A853] shadow-sm"
                      style={{ left: `${progressPercent}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={duration || 0}
                      step="0.1"
                      value={currentTime}
                      onChange={handleSeek}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        handleScrubStart();
                      }}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        handleScrubEnd();
                      }}
                      onPointerCancel={handleScrubEnd}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        handleScrubStart();
                      }}
                      onTouchEnd={(e) => {
                        e.stopPropagation();
                        handleScrubEnd();
                      }}
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Linha do tempo do vídeo"
                      aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>

                  {/* Compact Row: mm:ss / mm:ss + 1x / 2x / 3x Speed Selector */}
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span
                      data-testid="video-time-display"
                      className="text-xs font-medium text-[#F8F5EF] tabular-nums"
                    >
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>

                    <div
                      role="group"
                      aria-label="Velocidade de reprodução"
                      className="flex items-center gap-1"
                    >
                      {PLAYBACK_SPEEDS.map((speed) => {
                        const isActive = playbackRate === speed;
                        return (
                          <button
                            key={speed}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSpeedChange(speed);
                            }}
                            aria-pressed={isActive}
                            aria-label={`Velocidade ${speed}x`}
                            className={`inline-flex min-h-[28px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border px-2 py-1 text-[11px] font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4A853] ${
                              isActive
                                ? 'border-[#D4A853] bg-[#D4A853] text-[#14100C]'
                                : 'border-[#D4A853]/25 bg-[#120F0C]/70 text-[#F8F5EF]/85 hover:border-[#D4A853]/60 hover:text-[#F8F5EF]'
                            }`}
                          >
                            {speed}x
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-[#A89E90]">
              Recado direto de {BRAND.instructor} · Aperte o play para assistir
            </p>
          </div>

          {/* Editorial Text Column */}
          <div className="reveal-item min-w-0" style={{ '--reveal-delay': '80ms' } as React.CSSProperties}>
            <div className="relative rounded-2xl border border-[#D4A853]/[0.14] bg-[#1B1612] p-6 sm:p-8">
              <CornerFlourishes />

              <p className="text-xs font-semibold tracking-[0.14em] text-[#D4A853]">
                Instrutor {BRAND.instructorFullName}
              </p>

              <h2 className="font-display mt-2.5 text-2xl leading-tight font-bold text-[#F8F5EF] text-balance sm:text-3xl lg:text-[2.15rem]">
                Conheça o Curso Direto com{' '}
                <span className="text-[#D4A853]">{BRAND.instructor}</span>
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#A89E90] sm:text-base">
                Com mais de duas décadas à frente da {BRAND.name} em Jardim Jordão,{' '}
                {BRAND.instructor} preparou um método direto ao ponto: menos enrolação e mais
                prática real de barbearia para você sair cortando com segurança.
              </p>

              <ul className="mt-6 space-y-4">
                {VIDEO_HIGHLIGHTS.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D4A853]/35 bg-[#221C16] text-[#D4A853]">
                      <CheckMarkIcon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-[#F8F5EF]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#A89E90]">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href={whatsappVideoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 w-full min-h-[48px] px-5 py-3.5 text-center text-sm font-semibold leading-snug box-border overflow-hidden rounded-xl bg-[#D4A853] text-[#14100C] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#E0B866] active:scale-[0.98] active:bg-[#C2953E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F5EF]"
                >
                  <WhatsAppIcon className="w-[18px] h-[18px] shrink-0" />
                  <span>Tirar Dúvidas no WhatsApp</span>
                </a>

                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 w-full sm:w-auto sm:shrink-0 min-h-[48px] px-5 py-3.5 text-center text-sm font-medium leading-snug box-border overflow-hidden rounded-xl border border-[#D4A853]/[0.18] bg-[#221C16] text-[#F8F5EF] transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-[#D4A853]/65 hover:text-[#D4A853] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853]"
                >
                  <InstagramIcon className="w-[18px] h-[18px] shrink-0 text-[#D4A853]" />
                  <span>{BRAND.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
