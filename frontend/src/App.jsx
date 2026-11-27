import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import RouteAdmin from './components/RouteAdmin';
import ListeAnnonces from './pages/ListeAnnonces';
import DetailAnnonce from './pages/DetailAnnonce';
import Connexion from './pages/Connexion';
import Inscription from './pages/Inscription';
import MesFavoris from './pages/MesFavoris';
import MesDemandes from './pages/MesDemandes';
import Notifications from './pages/Notifications';
import DashboardClient from './pages/DashboardClient';
import Profil from './pages/Profil';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAnnonces from './pages/admin/AdminAnnonces';
import FormAnnonce from './pages/admin/FormAnnonce';
import AdminDemandes from './pages/admin/AdminDemandes';
import AdminClients from './pages/admin/AdminClients';
import AdminExports from './pages/admin/AdminExports';
import Accueil from './pages/Accueil';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/annonces" element={<ListeAnnonces />} />
        <Route path="/annonces/:id" element={<DetailAnnonce />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />

        {/* Espace client */}
        <Route path="/favoris" element={<MesFavoris />} />
        <Route path="/mes-demandes" element={<MesDemandes />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/tableau-de-bord" element={<DashboardClient />} />
        <Route path="/profil" element={<Profil />} />

        {/* Espace administrateur */}
        <Route path="/admin" element={<RouteAdmin><AdminDashboard /></RouteAdmin>} />
        <Route path="/admin/annonces" element={<RouteAdmin><AdminAnnonces /></RouteAdmin>} />
        <Route path="/admin/annonces/nouvelle" element={<RouteAdmin><FormAnnonce /></RouteAdmin>} />
        <Route path="/admin/annonces/:id/modifier" element={<RouteAdmin><FormAnnonce /></RouteAdmin>} />
        <Route path="/admin/demandes" element={<RouteAdmin><AdminDemandes /></RouteAdmin>} />
        <Route path="/admin/clients" element={<RouteAdmin><AdminClients /></RouteAdmin>} />
        <Route path="/admin/exports" element={<RouteAdmin><AdminExports /></RouteAdmin>} />
        <Route path="*" element={<p className="vide">Page introuvable.</p>} />
      </Routes>
    </Layout>
  );
}