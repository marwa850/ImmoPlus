import { useState } from 'react';
import { FileSpreadsheet, FileText, CalendarRange, Download } from 'lucide-react';
import api from '../../services/api';

export default function AdminExports() {
  const [mode, setMode] = useState('jour');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [erreur, setErreur] = useState('');

  // Télécharge un fichier depuis l'API en envoyant le token
  const telecharger = async (url, nomFichier, params = {}) => {
    setErreur('');
    try {
      const r = await api.get(url, { params, responseType: 'blob' });
      const lien = document.createElement('a');
      lien.href = URL.createObjectURL(r.data);
      lien.download = nomFichier;
      lien.click();
      URL.revokeObjectURL(lien.href);
    } catch {
      setErreur('Le téléchargement a échoué.');
    }
  };

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Exports</h1><p>Téléchargez vos données en Excel ou en PDF.</p></div>
      </div>
      {erreur && <p className="erreur">{erreur}</p>}

      <div className="cartes-stats" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        <div className="bloc carte-export vert">
          <span className="gros-icone"><FileSpreadsheet size={28} /></span>
          <h2>Annonces (Excel)</h2>
          <p>Liste complète des annonces avec prix, ville et statut.</p>
          <button className="btn" onClick={() => telecharger('/admin/export/annonces', 'annonces.xlsx')}><Download size={16} /> Télécharger .xlsx</button>
        </div>

        <div className="bloc carte-export vert">
          <span className="gros-icone"><FileSpreadsheet size={28} /></span>
          <h2>Offres (Excel)</h2>
          <p>Toutes les offres reçues avec le client et le montant.</p>
          <button className="btn" onClick={() => telecharger('/admin/export/offres', 'offres.xlsx')}><Download size={16} /> Télécharger .xlsx</button>
        </div>

        <div className="bloc carte-export rouge">
          <span className="gros-icone"><FileText size={28} /></span>
          <h2>Statistiques (PDF)</h2>
          <p>Chiffres clés, totaux et évolution mensuelle.</p>
          <button className="btn" onClick={() => telecharger('/admin/export/stats', 'rapport-statistiques.pdf')}><Download size={16} /> Télécharger .pdf</button>
        </div>
      </div>

      <div className="bloc carte-export rouge">
        <span className="gros-icone"><CalendarRange size={28} /></span>
        <h2>Planning des visites (PDF)</h2>
        <p>Choisissez un jour ou une semaine.</p>
        <div className="filtres" style={{ boxShadow: 'none', padding: 0, marginBottom: 0 }}>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="jour">Par jour</option>
            <option value="semaine">Par semaine</option>
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn" onClick={() => telecharger('/admin/export/visites', 'planning-visites.pdf', { mode, date })}>
            <Download size={16} /> Télécharger le planning
          </button>
        </div>
      </div>
    </div>
  );
}