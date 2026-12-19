export default function Brand({ label }: { label?: string }) {
  return (
    <a className="brand" href="#home" aria-label={label}>
      <span className="brand-mark" aria-hidden="true">X</span>
      <span>
        X<span className="accent">-</span>MAS
      </span>
    </a>
  );
}
