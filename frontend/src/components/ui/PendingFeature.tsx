export function PendingFeature({ owner, children }: { owner: string; children: React.ReactNode }) {
  return (
    <section className="panel pending">
      <span className="badge">Pendiente de implementación</span>
      <p>{children}</p>
      <p className="muted">Responsable: {owner}.</p>
    </section>
  );
}
