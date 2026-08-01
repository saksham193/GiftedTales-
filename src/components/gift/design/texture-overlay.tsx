export function TextureOverlay() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.65)_0_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(115deg,rgba(255,255,255,0.18),transparent_42%,rgba(0,0,0,0.28))]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.42)_100%)]" />
    </div>
  );
}
