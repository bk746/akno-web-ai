"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VOICE_SRC = "/voices/reception-masculine.mp3";

function PlayIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 11 12" fill="none" aria-hidden>
      <path
        d="M1.5 1.1v9.8c0 .6.7 1 .1 1.4L9.2 6.6c.6-.4.6-1.2 0-1.6L1.6.6c-.6-.4-1.1 0-1.1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 10 12" fill="none" aria-hidden>
      <rect x="1" y="1" width="2.8" height="10" rx="0.8" fill="currentColor" />
      <rect x="6.2" y="1" width="2.8" height="10" rx="0.8" fill="currentColor" />
    </svg>
  );
}

export function ReceptionVoicePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(VOICE_SRC);
    audio.preload = "metadata";
    audioRef.current = audio;

    const onEnded = () => setPlaying(false);
    const onError = () => {
      console.error(
        "[ReceptionVoicePlayer] Impossible de charger la piste audio :",
        VOICE_SRC,
      );
      setPlaying(false);
    };

    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    void audio.play().then(
      () => setPlaying(true),
      (err: unknown) => {
        console.error("[ReceptionVoicePlayer] Lecture audio impossible :", err);
        setPlaying(false);
      },
    );
  }, [playing]);

  return (
    <button
      type="button"
      className={`s4-voice-player${playing ? " is-playing" : ""}`}
      onClick={toggle}
      aria-pressed={playing}
    >
      <span className="s4-voice-icon" aria-hidden="true">
        {playing ? <PauseIcon /> : <PlayIcon />}
      </span>
      <span className="s4-voice-label">
        {playing ? "En lecture…" : "Écouter la voix"}
      </span>
      <span className="s4-voice-wave" aria-hidden="true">
        <span className="s4-voice-bar" />
        <span className="s4-voice-bar" />
        <span className="s4-voice-bar" />
        <span className="s4-voice-bar" />
      </span>
    </button>
  );
}