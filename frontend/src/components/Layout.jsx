import Sidebar from './Sidebar';
import Topbar from './Topbar';

// Le cadre de toutes les pages : barre latérale + barre du haut + contenu
export default function Layout({ children }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="zone">
        <Topbar />
        <main className="container">{children}</main>
      </div>
    </div>
  );
}