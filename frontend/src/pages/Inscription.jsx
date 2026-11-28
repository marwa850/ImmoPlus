import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Lock } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Inscription() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '',
    mot_de_passe: '', mot_de_passe_confirmation: '',
  });
  const [erreur, setErreur] = useState('');

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      const erreurs = err.response?.data?.errors;
      setErreur(erreurs ? Object.values(erreurs).flat().join(' ') : "Erreur d'inscription");
    }
  };

  return (
    <div className="auth">
      <div className="auth-image">
        <h2>Rejoignez ImmoPlus</h2>
        <p>Sauvegardez vos favoris, demandez des visites et envoyez vos offres.</p>
      </div>

      <form className="formulaire" onSubmit={envoyer}>
        <h1>Créer un compte</h1>
        {erreur && <p className="erreur">{erreur}</p>}
        <div className="ligne">
          <div className="champ-icone"><User size={18} /><input name="prenom" placeholder="Prénom" value={form.prenom} onChange={changer} required /></div>
          <div className="champ-icone"><User size={18} /><input name="nom" placeholder="Nom" value={form.nom} onChange={changer} required /></div>
        </div>
        <div className="champ-icone"><Mail size={18} /><input name="email" type="email" placeholder="Email" value={form.email} onChange={changer} required /></div>
        <div className="champ-icone"><Phone size={18} /><input name="telephone" placeholder="Téléphone" value={form.telephone} onChange={changer} /></div>
        <div className="champ-icone"><Lock size={18} /><input name="mot_de_passe" type="password" placeholder="Mot de passe (6 min)" value={form.mot_de_passe} onChange={changer} required /></div>
        <div className="champ-icone"><Lock size={18} /><input name="mot_de_passe_confirmation" type="password" placeholder="Confirmer le mot de passe" value={form.mot_de_passe_confirmation} onChange={changer} required /></div>
        <button type="submit">Créer mon compte</button>
        <p>Déjà inscrit ? <Link to="/connexion">Se connecter</Link></p>
      </form>
    </div>
  );
}