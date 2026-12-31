export default function RendezVousCard({ rdv, children }) {
  return (
    <article className="card">
      <strong>{new Date(rdv.date).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}</strong>
      <p>Patient : {rdv.patient?.nom}, médecin : {rdv.medecin?.nom} ({rdv.service?.nom})</p>
      <p>Motif : {rdv.motif}</p>
      <p>Statut : {rdv.statut.replace('_', ' ')}</p>
      {children}
    </article>
  );
}