/**
 * Section motion 16:9 entre Tarifs et FAQ.
 * Tant que `videoSrc` est absent, le composant ne rend rien pour préserver
 * la coupure nette #F5F5F7 (tarifs) → #000000 (FAQ).
 */
type MotionVideoSectionProps = {
  videoSrc?: string;
  poster?: string;
};

export function MotionVideoSection({ videoSrc, poster }: MotionVideoSectionProps) {
  if (!videoSrc) {
    return null;
  }

  return (
    <section className="s-motion" aria-label="Vidéo de présentation Akno">
      <div className="s-motion-inner">
        <video
          className="s-motion-video"
          src={videoSrc}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          controls
        />
      </div>
    </section>
  );
}