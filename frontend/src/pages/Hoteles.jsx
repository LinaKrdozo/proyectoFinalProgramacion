// pages/Hoteles.jsx
// CRUD de hoteles: tabla con búsqueda, filtro y paginación, y formulario en una ventana.

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { hotelService, categoriaService } from '../services/crudService';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 5;
const FORMULARIO_VACIO = {
  nombre: '',
  direccion: '',
  telefono: '',
  anio_construccion: '',
  id_categoria: '',
};
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

function Hoteles() {
  const { esAdmin } = useAuth();

  // Datos que vienen del backend
  const [hoteles, setHoteles] = useState([]);
  const [categorias, setCategorias] = useState([]);

  // Búsqueda, filtro y paginación
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [pagina, setPagina] = useState(1);

  // Ventana del formulario
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null); // null = creando, número = editando
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  // ---------- Cargar datos ----------
  async function cargarDatos() {
    try {
      // Las dos peticiones al mismo tiempo
      const [listaHoteles, listaCategorias] = await Promise.all([
        hotelService.listar(),
        categoriaService.listar(),
      ]);
      setHoteles(listaHoteles);
      setCategorias(listaCategorias);
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // ---------- Búsqueda, filtro y paginación ----------
  const texto = busqueda.trim().toLowerCase();
  const filtrados = hoteles.filter((hotel) => {
    const coincideTexto =
      hotel.nombre.toLowerCase().includes(texto) || hotel.direccion.toLowerCase().includes(texto);
    const coincideCategoria = filtroCategoria === '' || hotel.id_categoria === Number(filtroCategoria);
    return coincideTexto && coincideCategoria;
  });

  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  // ---------- Formulario ----------
  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(hotel) {
    setEditandoId(hotel.id_hotel);
    // Formulario precargado con los datos actuales
    setFormulario({
      nombre: hotel.nombre,
      direccion: hotel.direccion,
      telefono: hotel.telefono || '',
      anio_construccion: hotel.anio_construccion || '',
      id_categoria: hotel.id_categoria,
    });
    setModalAbierto(true);
  }

  // Un solo manejador para todos los campos, gracias al atributo "name"
  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function guardar(evento) {
    evento.preventDefault();

    // Validación en el frontend
    if (!formulario.nombre.trim() || !formulario.direccion.trim() || !formulario.id_categoria) {
      advertencia('El nombre, la dirección y la categoría son obligatorios.');
      return;
    }

    // Confirmación con SweetAlert2
    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Crear el hotel?',
      texto: formulario.nombre,
    });
    if (!confirmado) return;

    try {
      const datos = { ...formulario, id_categoria: Number(formulario.id_categoria) };
      if (editandoId) {
        await hotelService.actualizar(editandoId, datos);
        exito('Hotel actualizado');
      } else {
        await hotelService.crear(datos);
        exito('Hotel creado');
      }
      setModalAbierto(false);
      cargarDatos(); // recarga la tabla con los cambios
    } catch (error) {
      mostrarError(error);
    }
  }

  // ---------- Eliminar ----------
  async function eliminar(hotel) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará el hotel "${hotel.nombre}". Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await hotelService.eliminar(hotel.id_hotel);
      exito('Hotel eliminado');
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: el hotel tiene habitaciones registradas"
    }
  }

  // ---------- Pantalla ----------
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Gestión</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Hoteles</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        {esAdmin && (
          <button
            onClick={abrirCrear}
            className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
          >
            <Plus size={16} /> Nuevo hotel
          </button>
        )}
      </div>

      {/* Búsqueda y filtro */}
      <div className="mt-8 flex flex-wrap gap-4">
        <div className="relative min-w-60 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-marino/40" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
            placeholder="Buscar por nombre o dirección..."
            className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
          />
        </div>
        <select
          value={filtroCategoria}
          onChange={(e) => { setFiltroCategoria(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria.id_categoria} value={categoria.id_categoria}>
              {categoria.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-6 py-4 font-medium">Nombre</th>
              <th className="px-6 py-4 font-medium">Dirección</th>
              <th className="px-6 py-4 font-medium">Teléfono</th>
              <th className="px-6 py-4 font-medium">Año</th>
              <th className="px-6 py-4 font-medium">Categoría</th>
              {esAdmin && <th className="px-6 py-4 text-right font-medium">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-marino/50">
                  No se encontraron hoteles.
                </td>
              </tr>
            ) : (
              visibles.map((hotel) => (
                <tr key={hotel.id_hotel} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                  <td className="px-6 py-4 font-medium">{hotel.nombre}</td>
                  <td className="px-6 py-4">{hotel.direccion}</td>
                  <td className="px-6 py-4">{hotel.telefono || '—'}</td>
                  <td className="px-6 py-4">{hotel.anio_construccion || '—'}</td>
                  <td className="px-6 py-4">
                    <span className="bg-arena px-2 py-1 text-xs text-marino">{hotel.categoria}</span>
                  </td>
                  {esAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => abrirEditar(hotel)} className="text-marino/60 hover:text-dorado" title="Editar">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => eliminar(hotel)} className="text-marino/60 hover:text-red-600" title="Eliminar">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación y total */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs uppercase tracking-widest text-marino/50">
          {filtrados.length} {filtrados.length === 1 ? 'hotel' : 'hoteles'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Ventana del formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar hotel' : 'Nuevo hotel'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          <div>
            <label className={ESTILO_ETIQUETA}>Nombre *</label>
            <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={100} />
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>Dirección *</label>
            <input name="direccion" value={formulario.direccion} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={150} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={ESTILO_ETIQUETA}>Teléfono</label>
              <input name="telefono" value={formulario.telefono} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={20} />
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>Año de construcción</label>
              <input type="number" name="anio_construccion" value={formulario.anio_construccion} onChange={cambiarCampo} className={ESTILO_CAMPO} min={1901} max={new Date().getFullYear()} />
            </div>
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>Categoría *</label>
            <select name="id_categoria" value={formulario.id_categoria} onChange={cambiarCampo} className={ESTILO_CAMPO}>
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id_categoria} value={categoria.id_categoria}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Crear hotel'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Hoteles;