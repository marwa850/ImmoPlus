import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { urlImage } from '../utils/constantes';

// Grande image + miniatures cliquables + flèches
export default function Galerie({ images, typeBien }) {
  const [actuelle, setActuelle] = useState(0);

  // Sans photo : image par défaut selon le type de bien
  const liste = images.length > 0 ? images.map((i) => urlImage(i.chemin_image)) : [`/images/${typeBien}.jpg`];

  const aller = (sens) => setActuelle((actuelle + sens + liste.length) % liste.length);

  return (
    <div className="galerie">
      <div className="galerie-grande" style={{ backgroundImage: `url(${liste[actuelle]})` }}>
        {liste.length > 1 && (
          <>
            <button className="fleche gauche" onClick={() => aller(-1)}><ChevronLeft size={22} /></button>
            <button className="fleche droite" onClick={() => aller(1)}><ChevronRight size={22} /></button>
            <span className="compteur">{actuelle + 1} / {liste.length}</span>
          </>
        )}
      </div>

      {liste.length > 1 && (
        <div className="galerie-mini">
          {liste.map((src, i) => (
            <img key={src} src={src} alt="" className={i === actuelle ? 'actif' : ''} onClick={() => setActuelle(i)} />
          ))}
        </div>
      )}
    </div>
  );
}