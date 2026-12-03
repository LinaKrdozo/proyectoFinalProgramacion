// components/Avatar.jsx
// Foto de perfil del usuario, o un círculo con su inicial si no tiene foto.

import { useEffect, useState } from 'react';

function Avatar({ nombre, imagen, tamano = 'h-9 w-9 text-sm' }) {
  const [imagenRota, setImagenRota] = useState(false);

  // Cada vez que cambia la URL, se vuelve a intentar mostrar la foto
  useEffect(() => {
    setImagenRota(false);
  }, [imagen]);

  if (imagen && !imagenRota) {
    return (
      <img
        src={imagen}
        alt={nombre}
        onError={() => setImagenRota(true)} // si el enlace no es una imagen, muestra la inicial
        className={`${tamano} rounded-full object-cover`}
      />
    );
  }

  return (
    <div className={`${tamano} flex items-center justify-center rounded-full bg-marino font-titulo uppercase text-white`}>
      {nombre.charAt(0)}
    </div>
  );
}

export default Avatar;