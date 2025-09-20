export function Video({ src, className }: { src: string; className?: string }) {
    return <video src={src} className={`w-full ${className}`} controls />;
  }
  