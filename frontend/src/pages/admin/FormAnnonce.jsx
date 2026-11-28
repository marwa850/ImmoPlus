import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { urlImage } from '../../utils/constantes';

const vide = {
  titre: '', type_transaction: 'vente', prix: '', type_bien: 'appartement',
  adresse: '', ville: '', superficie: '', description: '',
  chambres: 0, salles_de_bain: 0, etage: '', nombre_etages: 1,
  ascenseur: false, balcon: false, piscine: false, jardin: false, garage: false,
};

export default function FormAnnonce() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(vide);
  const [fichiers, setFichiers] = useState([]);     // nouvelles photos choisies
  const [existantes, setExistantes] = useState([]); // photos déjà enregistrées
  const [erreur, setErreur] = useState('');

  // En modification : on charge l'annonce existante (route admin, voit aussi les brouillons)
  useEffect(() => {
    if (!id) return;
    api.get(`/admin/annonces/${id}`).then((r) => {
      const a = r.data;
      const d = a.bien.appartement || a.bien.villa || a.bien.maison || {};
      setForm({
        ...vide, ...d,
        titre: a.titre, type_transaction: a.type_transaction, prix: a.prix,
        type_bien: a.bien.type_bien, adresse: a.bien.adresse, ville: a.bien.ville,
        superficie: a.bien.superficie, description: a.bien.description || '',
        etage: d.etage ?? '',
      });
      setExistantes(a.bien.images);
    });
  }, [id]);

  const changer = (e) => {
    const { name, type, checked, value } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      if (id) {
        // Modification : les champs en JSON, puis les nouvelles photos à part
        await api.put(`/admin/annonces/${id}`, form);
        if (fichiers.length > 0) {
          const donnees = new FormData();
          fichiers.forEach((f) => donnees.append('images[]', f));
          await api.post(`/admin/annonces/${id}/images`, donnees);
        }
      } else {
        // Création : FormData car il contient des fichiers
        const donnees = new FormData();
        Object.entries(form).forEach(([cle, valeur]) => {
          if (typeof valeur === 'boolean') donnees.append(cle, valeur ? 1 : 0);
          else donnees.append(cle, valeur ?? '');
        });
        fichiers.forEach((f) => donnees.append('images[]', f));
        await api.post('/admin/annonces', donnees);
      }
      navigate('/admin/annonces');
    } catch (err) {
      const erreurs = err.response?.data?.errors;
      setErreur(erreurs ? Object.values(erreurs).flat().join(' ') : "Erreur d'enregistrement");
    }
  };

  // Supprime une photo déjà enregistrée
  const retirerImage = async (imageId) => {
    const r = await api.delete(`/admin/annonces/${id}/images/${imageId}`);
    setExistantes(r.data.bien.images);
  };

  // Choisit la photo principale
  const rendrePrincipale = async (imageId) => {
    const r = await api.patch(`/admin/annonces/${id}/images/${imageId}/principale`);
    setExistantes(r.data.bien.images);
  };

  const t = form.type_bien;

  return (
    <form className="formulaire large" onSubmit={envoyer}>
      <h1>{id ? "Modifier l'annonce" : 'Nouvelle annonce'}</h1>
      {erreur && <p className="erreur">{erreur}</p>}

      <input name="titre" placeholder="Titre" value={form.titre} onChange={changer} required />

      <div className="ligne">
        {id ? (
          <p className="type-fixe">Type de bien : <strong>{form.type_bien}</strong></p>
        ) : (
          <select name="type_bien" value={form.type_bien} onChange={changer}>
            <option value="appartement">Appartement</option>
            <option value="villa">Villa</option>
            <option value="maison">Maison</option>
          </select>
        )}
        <select name="type_transaction" value={form.type_transaction} onChange={changer}>
          <option value="vente">Vente</option>
          <option value="location">Location</option>
        </select>
      </div>

      <div className="ligne">
        <input name="prix" type="number" placeholder="Prix (MAD)" value={form.prix} onChange={changer} required />
        <input name="superficie" type="number" placeholder="Superficie (m²)" value={form.superficie} onChange={changer} required />
      </div>

      <div className="ligne">
        <input name="ville" placeholder="Ville" value={form.ville} onChange={changer} required />
        <input name="adresse" placeholder="Adresse / quartier" value={form.adresse} onChange={changer} required />
      </div>

      <div className="ligne">
        <input name="chambres" type="number" min="0" placeholder="Chambres" value={form.chambres} onChange={changer} />
        <input name="salles_de_bain" type="number" min="0" placeholder="Salles de bain" value={form.salles_de_bain} onChange={changer} />
      </div>

      {/* Champs propres à chaque type de bien */}
      {t === 'appartement' && (
        <>
          <input name="etage" type="number" placeholder="Étage" value={form.etage} onChange={changer} />
          <div className="cases">
            <label><input type="checkbox" name="ascenseur" checked={form.ascenseur} onChange={changer} /> Ascenseur</label>
            <label><input type="checkbox" name="balcon" checked={form.balcon} onChange={changer} /> Balcon</label>
          </div>
        </>
      )}
      {t !== 'appartement' && (
        <>
          <input name="nombre_etages" type="number" min="1" placeholder="Nombre d'étages" value={form.nombre_etages} onChange={changer} />
          <div className="cases">
            {t === 'villa' && <label><input type="checkbox" name="piscine" checked={form.piscine} onChange={changer} /> Piscine</label>}
            <label><input type="checkbox" name="jardin" checked={form.jardin} onChange={changer} /> Jardin</label>
            <label><input type="checkbox" name="garage" checked={form.garage} onChange={changer} /> Garage</label>
          </div>
        </>
      )}

      <textarea name="description" rows="4" placeholder="Description" value={form.description} onChange={changer} />

      {/* ---------- Photos du bien ---------- */}
      <h4 style={{ margin: '6px 0 0' }}>Photos du bien</h4>
      <p style={{ margin: 0, fontSize: 13 }}>
        Ajoute plusieurs photos (salon, chambres, cuisine...). La première est l'image principale.
      </p>
      <input type="file" accept="image/*" multiple onChange={(e) => setFichiers([...e.target.files])} />
      {fichiers.length > 0 && <p>{fichiers.length} nouvelle(s) photo(s) à envoyer.</p>}

      {existantes.length > 0 && (
        <div className="miniatures">
          {existantes.map((img) => (
            <div key={img.id} className={`miniature ${img.principale ? 'principale' : ''}`}>
              <img src={urlImage(img.chemin_image)} alt="" />
              <div className="miniature-actions">
                {!img.principale && <button type="button" onClick={() => rendrePrincipale(img.id)}>★</button>}
                <button type="button" onClick={() => retirerImage(img.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button type="submit">{id ? 'Enregistrer' : "Créer l'annonce"}</button>
    </form>
  );
}