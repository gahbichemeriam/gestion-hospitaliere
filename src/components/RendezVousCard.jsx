const BADGE = {
  en_attente: { cls: 'badge-waiting',   label: '⏳ En attente' },
  confirme:   { cls: 'badge-confirmed', label: '✅ Confirmé'   },
  termine:    { cls: 'badge-done',      label: '✔️ Terminé'   },
  annule:     { cls: 'badge-cancelled', label: '❌ Annulé'     },
};

export default function RendezVousCard({ rdv, children }) {
  const badge = BADGE[rdv.statut] || { cls: '', label: rdv.statut };
  const dateStr = new Date(rdv.date).toLocaleString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <div className="card-title">📅 {dateStr}</div>
          <div className="card-meta">
            Patient : <strong>{rdv.patient?.nom ?? '—'}</strong> &nbsp;·&nbsp;
            Médecin : <strong>{rdv.medecin?.nom ?? '—'}</strong>
            {rdv.service?.nom && <> &nbsp;·&nbsp; Service : <strong>{rdv.service.nom}</strong></>}
          </div>
        </div>
        <span className={`badge ${badge.cls}`}>{badge.label}</span>
      </div>
      {rdv.motif && <p className="card-meta">Motif : {rdv.motif}</p>}
      {children && <div className="card-actions" style={{ marginTop: 10 }}>{children}</div>}
    </article>
  );
}
