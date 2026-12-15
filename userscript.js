// ==UserScript==
// @name         Muse Live Avatar Auto-Downloader
// @namespace    https://muse.ai/
// @version      1.1.1
// @description  Automatically records and downloads the Muse live avatar video + audio feed.
// @author       alston808
// @license      CC BY 4.0
// @match        https://muse.ai/*
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// @homepageURL   https://github.com/alston808/muse-live-avatar-dl
// @supportURL    https://github.com/alston808/muse-live-avatar-dl/issues
// @updateURL     https://raw.githubusercontent.com/alston808/muse-live-avatar-dl/main/userscript.js
// @downloadURL   https://raw.githubusercontent.com/alston808/muse-live-avatar-dl/main/userscript.js
// ==/UserScript==

(function () {
  'use strict';

  const VIDEO_SELECTOR = 'video[data-testid="voice-video-stream"]';

  let activeRecorder = null;
  let activeSourceStream = null;
  let activeVideo = null;

  function getSupportedMimeType() {
    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4',
    ];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
  }

  function formatTimestamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  }

  function triggerDownload(chunks, mimeType) {
    if (!chunks.length) return;

    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `muse-avatar-${formatTimestamp()}.${ext}`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  function stopRecording() {
    if (activeRecorder && activeRecorder.state !== 'inactive') {
      console.log('[Muse Auto-Downloader] Stopping recording and saving...');
      activeRecorder.stop();
    }
  }

  function getLiveAudioTracks(videoStream) {
    const videoAudio = videoStream.getAudioTracks().filter((t) => t.readyState === 'live');
    if (videoAudio.length > 0) return videoAudio;

    // Muse routes call audio through a hidden <audio autoplay> element
    const audioEls = document.querySelectorAll('audio');
    for (const audio of audioEls) {
      if (audio.srcObject instanceof MediaStream) {
        const tracks = audio.srcObject.getAudioTracks().filter((t) => t.readyState === 'live');
        if (tracks.length > 0) return tracks;
      }
    }
    return [];
  }

  function startRecording(video) {
    const sourceStream =
      video.srcObject instanceof MediaStream
        ? video.srcObject
        : video.readyState >= 2 && !video.paused && video.captureStream
          ? video.captureStream()
          : null;

    if (!sourceStream || !sourceStream.active) return;

    const videoTracks = sourceStream.getVideoTracks().filter((t) => t.readyState === 'live');
    if (videoTracks.length === 0) return;

    // Already recording this exact source stream
    if (activeSourceStream === sourceStream && activeRecorder && activeRecorder.state === 'recording') {
      return;
    }

    stopRecording();

    const audioTracks = getLiveAudioTracks(sourceStream);
    const recordStream = new MediaStream([...videoTracks, ...audioTracks]);

    const mimeType = getSupportedMimeType();
    const options = mimeType ? { mimeType } : undefined;
    const chunks = [];

    let recorder;
    try {
      recorder = new MediaRecorder(recordStream, options);
    } catch (err) {
      console.error('[Muse Auto-Downloader] Failed to start MediaRecorder:', err);
      return;
    }

    activeRecorder = recorder;
    activeSourceStream = sourceStream;
    activeVideo = video;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      triggerDownload(chunks, recorder.mimeType || mimeType);
      if (activeRecorder === recorder) {
        activeRecorder = null;
        activeSourceStream = null;
        activeVideo = null;
      }
    };

    videoTracks.forEach((track) => {
      track.addEventListener('ended', () => {
        const anyLive = sourceStream.getVideoTracks().some((t) => t.readyState === 'live');
        if (!anyLive && activeRecorder === recorder) {
          stopRecording();
        }
      });
    });

    recorder.start(1000);
    console.log(
      `[Muse Auto-Downloader] Recording started (${videoTracks.length} video, ${audioTracks.length} audio)`
    );
  }

  function checkState() {
    const video = document.querySelector(VIDEO_SELECTOR);

    if (activeRecorder && activeRecorder.state === 'recording') {
      const videoGone = !activeVideo || !document.contains(activeVideo);
      const streamChanged = activeVideo && activeVideo.srcObject && activeVideo.srcObject !== activeSourceStream;
      const streamCleared = activeVideo && !activeVideo.srcObject && activeSourceStream;

      if (videoGone || streamChanged || streamCleared) {
        stopRecording();
      }
    }

    if (video && (!activeRecorder || activeRecorder.state === 'inactive')) {
      startRecording(video);
    }
  }

  function bindVideoEvents(video) {
    if (video.dataset.tmMuseBound) return;
    video.dataset.tmMuseBound = '1';

    video.addEventListener('playing', checkState);
    video.addEventListener('loadedmetadata', checkState);
    video.addEventListener('emptied', () => {
      if (activeVideo === video) stopRecording();
    });
  }

  const observer = new MutationObserver(() => {
    const video = document.querySelector(VIDEO_SELECTOR);
    if (video) bindVideoEvents(video);
    checkState();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Catch End Call clicks immediately
  document.addEventListener(
    'click',
    (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-pel-click="voice_end_call"]')) {
        stopRecording();
      }
    },
    true
  );

  // Poll to catch srcObject property assignments that don't mutate the DOM
  setInterval(checkState, 1000);

  window.addEventListener('pagehide', stopRecording);

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Save current avatar recording now', stopRecording);
  }

  const initialVideo = document.querySelector(VIDEO_SELECTOR);
  if (initialVideo) bindVideoEvents(initialVideo);
  checkState();
})();
