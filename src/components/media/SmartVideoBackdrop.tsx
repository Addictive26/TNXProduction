'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { SlidePreloadMode } from '@/lib/networkProfile';
import { resolveProjectPosterUrl, resolveVideoPlayback } from '@/lib/videoSource';

interface SmartVideoBackdropProps {
  title: string;
  videoMp4?: string;
  videoWebm?: string;
  vimeoId?: string;
  posterUrl?: string;
  className?: string;
  autoPlay?: boolean;
  mountIframe?: boolean;
  preloadMode?: SlidePreloadMode;
  reducedMotion?: boolean;
  onReady?: () => void;
}

type EmbedCommand = 'play' | 'pause' | 'restart' | 'mute';

function sendEmbedCommand(
  iframe: HTMLIFrameElement | null,
  kind: 'youtube' | 'vimeo' | 'iframe',
  command: EmbedCommand
) {
  if (!iframe?.contentWindow || kind === 'iframe') return;
  try {
    if (kind === 'youtube') {
      const funcMap: Record<EmbedCommand, { func: string; args: unknown }> = {
        play: { func: 'playVideo', args: '' },
        pause: { func: 'pauseVideo', args: '' },
        restart: { func: 'seekTo', args: [0, true] },
        mute: { func: 'mute', args: '' },
      };
      const payload = funcMap[command];
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: payload.func, args: payload.args }),
        '*'
      );
    } else if (kind === 'vimeo') {
      const payloadMap: Record<EmbedCommand, Record<string, unknown>> = {
        play: { method: 'play' },
        pause: { method: 'pause' },
        restart: { method: 'setCurrentTime', value: 0 },
        mute: { method: 'setVolume', value: 0 },
      };
      iframe.contentWindow.postMessage(JSON.stringify(payloadMap[command]), '*');
    }
  } catch {
    // Ignore cross-origin postMessage errors before embed player finishes bootstrapping
  }
}

/**
 * Full-bleed background video / embed surface shared across /home Hero,
 * /projects/[slug] hero banner, and /about showreel:
 * - Preloads upcoming native MP4/WebM videos smoothly before arrival
 * - Keeps YouTube/Vimeo iframes mounted across preload -> active transitions
 *   (zero reload delay!) using postMessage play/pause/seek control
 * - Crossfades smoothly from poster to playing media with zero black frame flash
 */
export function SmartVideoBackdrop({
  title,
  videoMp4,
  videoWebm,
  vimeoId,
  posterUrl,
  className = '',
  autoPlay = true,
  mountIframe = true,
  preloadMode,
  reducedMotion = false,
  onReady,
}: SmartVideoBackdropProps) {
  const effectivePreload: SlidePreloadMode = preloadMode ?? (autoPlay ? 'active' : 'metadata');
  const effectivePoster = resolveProjectPosterUrl(posterUrl, videoMp4, videoWebm);
  const source = resolveVideoPlayback(videoMp4, videoWebm, vimeoId);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const readyFiredRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);
  const bufferPauseTimerRef = useRef<number | null>(null);
  const prevAutoPlayRef = useRef(autoPlay);
  const loadTriggeredForRef = useRef<string>('');

  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const sourceKey =
    source.kind === 'native'
      ? `native:${source.mp4}|${source.webm}`
      : source.kind === 'youtube' || source.kind === 'vimeo'
        ? `${source.kind}:${source.id}`
        : source.kind === 'iframe'
          ? `iframe:${source.url}`
          : 'none';

  // Store the embed URL once per source key so transitioning from preload -> active
  // never changes `src` or forces React to reload the iframe from scratch.
  const [mountedEmbed, setMountedEmbed] = useState<{ key: string; url: string } | null>(null);

  const shouldMountIframe =
    !reducedMotion &&
    mountIframe &&
    (source.kind === 'youtube' || source.kind === 'vimeo' || source.kind === 'iframe') &&
    (autoPlay || effectivePreload === 'warm-buffer' || effectivePreload === 'warm-player');

  useEffect(() => {
    readyFiredRef.current = false;
    setVideoReady(false);
    setVideoFailed(false);
    setIframeLoaded(false);
    loadTriggeredForRef.current = '';
  }, [sourceKey]);

  const markReady = () => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady?.();
    }
  };

  // Capture initial embed src when first permitted to mount
  useEffect(() => {
    if (source.kind !== 'youtube' && source.kind !== 'vimeo' && source.kind !== 'iframe') {
      return;
    }
    if (!shouldMountIframe) return;
    if (mountedEmbed?.key === sourceKey) return;

    const initialUrl =
      source.kind === 'iframe'
        ? source.url
        : source.getEmbedUrl({
            autoplay: autoPlay || effectivePreload === 'warm-buffer',
            muted: true,
            loop: true,
            controls: false,
            enableJsApi: true,
          });
    setMountedEmbed({ key: sourceKey, url: initialUrl });
  }, [shouldMountIframe, source, sourceKey, autoPlay, effectivePreload, mountedEmbed?.key]);

  // Native <video> adaptive buffering, instant play on arrival, and clean pause on exit
  useEffect(() => {
    if (source.kind !== 'native') return;
    const video = videoRef.current;
    if (!video) return;

    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }

    const shouldFullBuffer =
      effectivePreload === 'active' ||
      effectivePreload === 'warm-buffer' ||
      effectivePreload === 'warm-player';

    if (shouldFullBuffer && video.readyState < 2 && loadTriggeredForRef.current !== sourceKey) {
      loadTriggeredForRef.current = sourceKey;
      video.preload = 'auto';
      try {
        video.load();
      } catch {
        // Ignore load errors on unmounted or blocked media
      }
    }

    if (video.readyState >= 2) {
      setVideoReady(true);
      if (autoPlay) markReady();
    }

    if (autoPlay && !reducedMotion) {
      video.muted = true;
      video.play().catch(() => {
        // Ignore autoplay policy rejection if browser blocks it
      });
    } else {
      if (!video.paused) {
        video.pause();
      }
      if (video.currentTime > 0) {
        pauseTimerRef.current = window.setTimeout(() => {
          if (videoRef.current && !prevAutoPlayRef.current) {
            try {
              videoRef.current.currentTime = 0;
            } catch {
              // Ignore seek errors before metadata is loaded
            }
          }
        }, 1150);
      }
    }

    prevAutoPlayRef.current = autoPlay;

    return () => {
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source.kind, sourceKey, autoPlay, effectivePreload, reducedMotion]);

  // Iframe play / pause / seek lifecycle via postMessage (zero reload)
  useEffect(() => {
    if (source.kind !== 'youtube' && source.kind !== 'vimeo') return;
    const iframe = iframeRef.current;
    if (!iframe || !iframeLoaded) return;

    if (bufferPauseTimerRef.current !== null) {
      window.clearTimeout(bufferPauseTimerRef.current);
      bufferPauseTimerRef.current = null;
    }

    if (autoPlay && !reducedMotion) {
      sendEmbedCommand(iframe, source.kind, 'mute');
      if (!prevAutoPlayRef.current) {
        sendEmbedCommand(iframe, source.kind, 'restart');
      }
      sendEmbedCommand(iframe, source.kind, 'play');
      markReady();
    } else if (effectivePreload === 'warm-buffer') {
      // Allow opening segments to buffer silently while offscreen, then pause to save CPU/GPU
      bufferPauseTimerRef.current = window.setTimeout(() => {
        if (!prevAutoPlayRef.current && iframeRef.current) {
          sendEmbedCommand(iframeRef.current, source.kind, 'pause');
        }
      }, 1800);
    } else {
      sendEmbedCommand(iframe, source.kind, 'pause');
    }

    prevAutoPlayRef.current = autoPlay;

    return () => {
      if (bufferPauseTimerRef.current !== null) {
        window.clearTimeout(bufferPauseTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source.kind, iframeLoaded, autoPlay, effectivePreload, reducedMotion]);

  if (source.kind === 'youtube' || source.kind === 'vimeo' || source.kind === 'iframe') {
    const embedSrc =
      mountedEmbed?.key === sourceKey
        ? mountedEmbed.url
        : shouldMountIframe
          ? source.kind === 'iframe'
            ? source.url
            : source.getEmbedUrl({
                autoplay: autoPlay || effectivePreload === 'warm-buffer',
                muted: true,
                loop: true,
                controls: false,
                enableJsApi: true,
              })
          : null;

    return (
      <>
        {effectivePoster ? (
          <img
            src={effectivePoster}
            alt={`${title} showcase frame`}
            className={className}
            loading="eager"
          />
        ) : null}
        {embedSrc && !reducedMotion ? (
          <iframe
            key={sourceKey}
            ref={iframeRef}
            src={embedSrc}
            title={`${title} background preview`}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            loading="eager"
            aria-hidden="true"
            tabIndex={-1}
            data-preload-mode={effectivePreload}
            data-media-ready={iframeLoaded ? 'true' : 'false'}
            onLoad={() => {
              setIframeLoaded(true);
              if (autoPlay) {
                markReady();
                if (source.kind === 'youtube' || source.kind === 'vimeo') {
                  sendEmbedCommand(iframeRef.current, source.kind, 'mute');
                  sendEmbedCommand(iframeRef.current, source.kind, 'play');
                }
              }
            }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'max(100%, 177.78vh)',
              height: 'max(100%, 56.25vw)',
              border: 0,
              pointerEvents: 'none',
              opacity: iframeLoaded ? 1 : 0,
              transition: 'opacity 0.28s ease',
            }}
          />
        ) : null}
      </>
    );
  }

  if (source.kind === 'native') {
    const preloadAttr =
      effectivePreload === 'active' ||
      effectivePreload === 'warm-buffer' ||
      effectivePreload === 'warm-player'
        ? 'auto'
        : effectivePreload === 'metadata'
          ? 'metadata'
          : 'none';

    return (
      <>
        {effectivePoster ? (
          <img
            src={effectivePoster}
            alt={`${title} showcase frame`}
            className={className}
            loading={effectivePreload === 'none' ? 'lazy' : 'eager'}
          />
        ) : null}
        <video
          key={sourceKey}
          ref={videoRef}
          className={className}
          poster={effectivePoster || undefined}
          autoPlay={autoPlay && !reducedMotion}
          muted
          loop
          playsInline
          preload={preloadAttr}
          aria-hidden="true"
          data-preload-mode={effectivePreload}
          data-media-ready={videoReady ? 'true' : 'false'}
          onLoadedData={() => {
            setVideoReady(true);
            if (autoPlay) markReady();
          }}
          onCanPlay={() => {
            setVideoReady(true);
            if (autoPlay) markReady();
          }}
          onPlaying={() => {
            setVideoReady(true);
            if (autoPlay) markReady();
          }}
          onError={() => {
            setVideoFailed(true);
            if (autoPlay) markReady();
          }}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: videoReady && !videoFailed ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
        >
          {source.webm ? <source src={source.webm} type="video/webm" /> : null}
          {source.mp4 ? <source src={source.mp4} type="video/mp4" /> : null}
        </video>
      </>
    );
  }

  if (effectivePoster) {
    return (
      <img
        src={effectivePoster}
        alt={`${title} showcase frame`}
        className={className}
        loading="eager"
      />
    );
  }

  return null;
}
