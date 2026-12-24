export function Mascot({ alt, className }: { alt: string; className?: string }) {
  return <img className={className} src="/mascote-neto.svg" alt={alt} />;
}
