import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Home, House, Building2, Heart, CalendarCheck, Bell, User, LayoutDashboard,
  Users, Download, ClipboardList, LogOut, LogIn, UserPlus, Crown,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Lien = ({ to, icone: Icone, texte, end }) => (
  <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
    <Icone size={18} /> {texte}
  </NavLink>
);

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role.nom;

  const deconnecter = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <Link to="/" className="logo">
        <span className="logo-icone"><House size={22} /></span> Immo<span>Plus</span>
      </Link>
      {role === 'admin' && <div className="badge-admin"><Crown size={18} /> Admin</div>}

      <nav className="menu">
        <Lien to="/" end icone={Home} texte="Accueil" />
        <Lien to="/annonces" icone={Building2} texte="Annonces" />

        {role === 'client' && (
          <>
            <Lien to="/tableau-de-bord" icone={LayoutDashboard} texte="Tableau de bord" />
            <Lien to="/favoris" icone={Heart} texte="Favoris" />
            <Lien to="/mes-demandes" icone={CalendarCheck} texte="Mes demandes" />
            <Lien to="/notifications" icone={Bell} texte="Notifications" />
            <Lien to="/profil" icone={User} texte="Mon compte" />
          </>
        )}

        {role === 'admin' && (
          <>
            <Lien to="/admin" end icone={LayoutDashboard} texte="Dashboard" />
            <Lien to="/admin/annonces" icone={Building2} texte="Gestion annonces" />
            <Lien to="/admin/demandes" icone={ClipboardList} texte="Demandes" />
            <Lien to="/admin/clients" icone={Users} texte="Utilisateurs" />
            <Lien to="/admin/exports" icone={Download} texte="Exports" />
            <Lien to="/notifications" icone={Bell} texte="Notifications" />
            <Lien to="/profil" icone={User} texte="Mon compte" />
          </>
        )}
      </nav>

      <div className="sidebar-bas">
        {user ? (
          <button className="btn btn-contour" onClick={deconnecter}><LogOut size={18} /> Déconnexion</button>
        ) : (
          <>
            <Link to="/connexion" className="btn btn-contour"><LogIn size={18} /> Se connecter</Link>
            <Link to="/inscription" className="btn"><UserPlus size={18} /> S'inscrire</Link>
          </>
        )}
      </div>
    </aside>
  );
}