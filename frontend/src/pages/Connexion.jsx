import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Connexion() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      const user = await login(email, motDePasse);
      navigate(user.role.nom === 'admin' ? '/admin' : '/');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur de connexion');
    }
  };

  return (
    <div className="auth">
      <div className="auth-image">
        <h2>Bienvenue sur ImmoPlus</h2>
        <p>Votre partenaire immobilier de confiance.</p>
      </div>

      <form className="formulaire" onSubmit={envoyer}>
        <h1>Se connecter</h1>
        {erreur && <p className="erreur">{erreur}</p>}
        <div className="champ-icone"><Mail size={18} />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="champ-icone"><Lock size={18} />
          <input type="password" placeholder="Mot de passe" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required />
        </div>
        <button type="submit">Se connecter</button>
        <p>Pas de compte ? <Link to="/inscription">Créer un compte</Link></p>
      </form>
    </div>
  );
}