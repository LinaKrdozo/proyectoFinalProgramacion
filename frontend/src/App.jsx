// App.jsx — prueba temporal del carrusel
import Carrusel from './components/Carrusel';

const FOTOS = ['/img/hotel1.jpg', '/img/hotel2.jpg', '/img/hotel3.jpg'];

function App() {
  return (
    <div className="h-screen">
      <Carrusel imagenes={FOTOS}>
        <div className="flex h-full items-center justify-center">
          <div className="bg-white/95 p-10 text-center shadow-xl">
            <h1 className="text-4xl font-light uppercase tracking-[0.3em] text-marino">
              Hoteles del Eje
            </h1>
            <p className="mt-3 text-sm uppercase tracking-widest text-dorado">
              Panel de administración
            </p>
          </div>
        </div>
      </Carrusel>
    </div>
  );
}

export default App;