import { useState } from 'react';
import { User, Mail, Phone, Lock, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';

const lireErreur = (err) =>
  err.response?.data?.message ||
  Object.values(err.response?.data?.errors || {}).flat().join(' ') ||
  'Erreur';

export default function Profil() {
  const { user, majUser } = useAuth();
  const [form, setForm] = useState({
    nom: user.nom, prenom: user.prenom, email: user.email, telephone: user.telephone || '',
  });
  const [mdp, setMdp] = useState({ ancien: '', mot_de_passe: '', mot_de_passe_confirmation: '' });
  const [retour1, setRetour1] = useState({ type: '', texte: '' });
  const [retour2, setRetour2] = useState({ type: '', texte: '' });

  const changerForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const changerMdp = (e) => setMdp({ ...mdp, [e.target.name]: e.target.value });

  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      const r = await api.put('/profil', form);
      majUser(r.data);
      setRetour1({ type: 'succes', texte: 'Profil mis à jour' });
    } catch (err) {
      setRetour1({ type: 'erreur', texte: lireErreur(err) });
    }
  };

  const modifierMdp = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profil/mot-de-passe', mdp);
      setRetour2({ type: 'succes', texte: 'Mot de passe modifié' });
      setMdp({ ancien: '', mot_de_passe: '', mot_de_passe_confirmation: '' });
    } catch (err) {
      setRetour2({ type: 'erreur', texte: lireErreur(err) });
    }
  };

  return (
    <div className="admin">
      <div className="compte-entete">
        <span className="avatar-grand">{user.prenom[0]}{user.nom[0]}</span>
        <div>
          <h1>{user.prenom} {user.nom}</h1>
          <p>{user.email}</p>
          <span className="role-badge">{user.role.nom}</span>
        </div>
      </div>

      <div className="actions-client">
        <form className="bloc form-client" onSubmit={enregistrer}>
          <h2><User size={20} /> Mes informations</h2>
          {retour1.texte && <p className={retour1.type}>{retour1.texte}</p>}
          <div className="ligne">
            <div className="champ-icone"><User size={18} /><input name="prenom" placeholder="Prénom" value={form.prenom} onChange={changerForm} required /></div>
            <div className="champ-icone"><User size={18} /><input name="nom" placeholder="Nom" value={form.nom} onChange={changerForm} required /></div>
          </div>
          <div className="champ-icone"><Mail size={18} /><input name="email" type="email" placeholder="Email" value={form.email} onChange={changerForm} required /></div>
          <div className="champ-icone"><Phone size={18} /><input name="telephone" placeholder="Téléphone" value={form.telephone} onChange={changerForm} /></div>
          <button className="btn" type="submit" style={{ justifyContent: 'center' }}>Enregistrer</button>
        </form>

        <form className="bloc form-client" onSubmit={modifierMdp}>
          <h2><ShieldCheck size={20} /> Sécurité</h2>
          {retour2.texte && <p className={retour2.type}>{retour2.texte}</p>}
          <div className="champ-icone"><Lock size={18} /><input type="password" name="ancien" placeholder="Ancien mot de passe" value={mdp.ancien} onChange={changerMdp} required /></div>
          <div className="champ-icone"><Lock size={18} /><input type="password" name="mot_de_passe" placeholder="Nouveau mot de passe (6 min)" value={mdp.mot_de_passe} onChange={changerMdp} required /></div>
          <div className="champ-icone"><Lock size={18} /><input type="password" name="mot_de_passe_confirmation" placeholder="Confirmer" value={mdp.mot_de_passe_confirmation} onChange={changerMdp} required /></div>
          <button className="btn" type="submit" style={{ justifyContent: 'center' }}>Changer le mot de passe</button>
        </form>
      </div>
    </div>
  );
}