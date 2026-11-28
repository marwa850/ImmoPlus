import { useEffect, useState } from 'react';
import { CalendarDays, Wallet, Bell, CheckCheck } from 'lucide-react';
import api from '../services/api';

// Une icône par type de notification
const icones = { visite: CalendarDays, offre: Wallet };

export default function Notifications() {
  const [notifs, setNotifs] = useState([]);

  const charger = () => api.get('/notifications').then((r) => setNotifs(r.data));

  useEffect(() => {
    charger();
  }, []);

  // Marque une notification comme lue au clic
  const lire = async (n) => {
    if (n.lu) return;
    await api.patch(`/notifications/${n.id}/lue`);
    charger();
  };

  const toutLire = async () => {
    await api.patch('/notifications/tout-lire');
    charger();
  };

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Notifications</h1><p>Suivez l'évolution de vos visites et de vos offres.</p></div>
        <button className="btn btn-clair" onClick={toutLire}><CheckCheck size={18} /> Tout marquer comme lu</button>
      </div>

      {notifs.length === 0 && <p className="vide">Aucune notification.</p>}

      <div className="liste-notifs">
        {notifs.map((n) => {
          const Icone = icones[n.type] || Bell;
          return (
            <div key={n.id} className={`notif ${n.lu ? '' : 'non-lue'}`} onClick={() => lire(n)}>
              <span className="notif-icone"><Icone size={20} /></span>
              <div>
                <p>{n.message}</p>
                <small>{new Date(n.date_creation).toLocaleString('fr-FR')}</small>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}