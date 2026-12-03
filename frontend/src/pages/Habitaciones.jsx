// pages/Habitaciones.jsx
// CRUD de habitaciones. Todos ven la tabla; solo admin crea, edita y elimina.

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { habitacionService, hotelService, tipoHabitacionService } from '../services/crudService';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 6;
const FORMULARIO_VACIO = { id_hotel: '', codigo: '', id_tipo: '' };
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

// El piso sale del código: '304' → 3, '1201' → 12 (atributo derivado)
function calcularPiso(codigo) {
  return codigo.length >= 3 ? codigo.slice(0, -2) : '—';
}

function Habitaciones() {
  const { esAdmin } = useAuth();

  const [habitaciones, setHabitaciones] = useState([]);
  const [hoteles, setHoteles] = useState([]);
  const [tipos, setTipos] = useState([]);

  const [filtroHotel, setFiltroHotel] = useState(''); // este filtro lo hace el BACKEND
  const [filtroTipo, setFiltroTipo] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  // Hoteles y tipos: para los filtros y el formulario (se cargan una vez)
  useEffect(() => {
    async function cargarListas() {
      try {
        const [listaHoteles, listaTipos] = await Promise.all([
          hotelService.listar(),
          tipoHabitacionService.listar(),
        ]);
        setHoteles(listaHoteles);
        setTipos(listaTipos);
      } catch (error) {
        mostrarError(error);
      }
    }
    cargarListas();
  }, []);

  // Habitaciones: se vuelven a pedir al backend cada vez que cambia el hotel elegido
  async function cargarHabitaciones() {
    try {
      const filtro = filtroHotel ? { id_hotel: filtroHotel } : undefined; // → /habitaciones?id_hotel=2
      setHabitaciones(await habitacionService.listar(filtro));
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarHabitaciones();
  }, [filtroHotel]);

  // Búsqueda y filtro por tipo (en el navegador) + paginación
  const texto = busqueda.trim().toLowerCase();
  const filtradas = habitaciones.filter((habitacion) => {
    const coincideTexto = habitacion.codigo.toLowerCase().includes(texto);
    const coincideTipo = filtroTipo === '' || habitacion.id_tipo === Number(filtroTipo);
    return coincideTexto && coincideTipo;
  });
  const totalPaginas = Math.ceil(filtradas.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  function abrirCrear() {
    setEditandoId(null);
    // Si hay un hotel filtrado, se preselecciona en el formulario
    setFormulario({ ...FORMULARIO_VACIO, id_hotel: filtroHotel });
    setModalAbierto(true);
  }

  function abrirEditar(habitacion) {
    setEditandoId(habitacion.id_habitacion);
    setFormulario({
      id_hotel: habitacion.id_hotel,
      codigo: habitacion.codigo,
      id_tipo: habitacion.id_tipo,
    });
    setModalAbierto(true);
  }

  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function guardar(evento) {
    evento.preventDefault();

    if (!formulario.id_hotel || !formulario.codigo.trim() || !formulario.id_tipo) {
      advertencia('El hotel, el código y el tipo son obligatorios.');
      return;
    }

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Crear la habitación?',
      texto: `Habitación ${formulario.codigo}`,
    });
    if (!confirmado) return;

    try {
      const datos = {
        id_hotel: Number(formulario.id_hotel),
        codigo: formulario.codigo.trim(),
        id_tipo: Number(formulario.id_tipo),
      };
      if (editandoId) {
        await habitacionService.actualizar(editandoId, datos);
        exito('Habitación actualizada');
      } else {
        await habitacionService.crear(datos);
        exito('Habitación creada');
      }
      setModalAbierto(false);
      cargarHabitaciones();
    } catch (error) {
      mostrarError(error); // ej: "Ya existe una habitación con ese código en este hotel"
    }
  }

  async function eliminar(habitacion) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará la habitación ${habitacion.codigo} del ${habitacion.hotel}. Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await habitacionService.eliminar(habitacion.id_habitacion);
      exito('Habitación eliminada');
      cargarHabitaciones();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: la habitación está en una o más reservas"
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Gestión</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Habitaciones</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        {esAdmin && (
          <button
            onClick={abrirCrear}
            className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
          >
            <Plus size={16} /> Nueva habitación
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="mt-8 flex flex-wrap gap-4">
        <select
          value={filtroHotel}
          onChange={(e) => { setFiltroHotel(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado"
        >
          <option value="">Todos los hoteles</option>
          {hoteles.map((hotel) => (
            <option key={hotel.id_hotel} value={hotel.id_hotel}>{hotel.nombre}</option>
          ))}
        </select>
        <select
          value={filtroTipo}
          onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado"
        >
          <option value="">Todos los tipos</option>
          {tipos.map((tipo) => (
            <option key={tipo.id_tipo} value={tipo.id_tipo}>{tipo.nombre}</option>
          ))}
        </select>
        <div className="relative min-w-48 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-marino/40" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
            placeholder="Buscar por código..."
            className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-6 py-4 font-medium">Código</th>
              <th className="px-6 py-4 font-medium">Piso</th>
              <th className="px-6 py-4 font-medium">Hotel</th>
              <th className="px-6 py-4 font-medium">Tipo</th>
              {esAdmin && <th className="px-6 py-4 text-right font-medium">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-marino/50">No se encontraron habitaciones.</td>
              </tr>
            ) : (
              visibles.map((habitacion) => (
                <tr key={habitacion.id_habitacion} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                  <td className="px-6 py-4 font-titulo text-lg font-light">{habitacion.codigo}</td>
                  <td className="px-6 py-4">{calcularPiso(habitacion.codigo)}</td>
                  <td className="px-6 py-4">{habitacion.hotel}</td>
                  <td className="px-6 py-4">
                    <span className="bg-arena px-2 py-1 text-xs text-marino">{habitacion.tipo}</span>
                  </td>
                  {esAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => abrirEditar(habitacion)} className="text-marino/60 hover:text-dorado" title="Editar">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => eliminar(habitacion)} className="text-marino/60 hover:text-red-600" title="Eliminar">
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
          {filtradas.length} {filtradas.length === 1 ? 'habitación' : 'habitaciones'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar habitación' : 'Nueva habitación'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          <div>
            <label className={ESTILO_ETIQUETA}>Hotel *</label>
            <select name="id_hotel" value={formulario.id_hotel} onChange={cambiarCampo} className={ESTILO_CAMPO}>
              <option value="">Selecciona un hotel</option>
              {hoteles.map((hotel) => (
                <option key={hotel.id_hotel} value={hotel.id_hotel}>{hotel.nombre}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={ESTILO_ETIQUETA}>Código *</label>
              <input name="codigo" value={formulario.codigo} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={10} placeholder="Ej: 304" />
              <p className="mt-1 text-xs text-marino/50">
                {formulario.codigo.length >= 3 ? `Piso ${calcularPiso(formulario.codigo)}` : 'El primer dígito indica el piso'}
              </p>
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>Tipo *</label>
              <select name="id_tipo" value={formulario.id_tipo} onChange={cambiarCampo} className={ESTILO_CAMPO}>
                <option value="">Selecciona un tipo</option>
                {tipos.map((tipo) => (
                  <option key={tipo.id_tipo} value={tipo.id_tipo}>{tipo.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Crear habitación'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Habitaciones;