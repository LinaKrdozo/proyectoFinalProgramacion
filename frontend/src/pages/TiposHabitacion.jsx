// pages/TiposHabitacion.jsx
// CRUD de tipos de habitación (solo admin).

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { tipoHabitacionService } from '../services/crudService';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 5;
const FORMULARIO_VACIO = { nombre: '', descripcion: '' };
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

function TiposHabitacion() {
  const [tipos, setTipos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  async function cargarDatos() {
    try {
      setTipos(await tipoHabitacionService.listar());
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // Búsqueda y paginación
  const texto = busqueda.trim().toLowerCase();
  const filtrados = tipos.filter(
    (tipo) =>
      tipo.nombre.toLowerCase().includes(texto) ||
      (tipo.descripcion || '').toLowerCase().includes(texto)
  );
  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(tipo) {
    setEditandoId(tipo.id_tipo);
    setFormulario({ nombre: tipo.nombre, descripcion: tipo.descripcion || '' });
    setModalAbierto(true);
  }

  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function guardar(evento) {
    evento.preventDefault();

    if (!formulario.nombre.trim()) {
      advertencia('El nombre es obligatorio.');
      return;
    }

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Crear el tipo de habitación?',
      texto: formulario.nombre,
    });
    if (!confirmado) return;

    try {
      if (editandoId) {
        await tipoHabitacionService.actualizar(editandoId, formulario);
        exito('Tipo de habitación actualizado');
      } else {
        await tipoHabitacionService.crear(formulario);
        exito('Tipo de habitación creado');
      }
      setModalAbierto(false);
      cargarDatos();
    } catch (error) {
      mostrarError(error);
    }
  }

  async function eliminar(tipo) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará el tipo "${tipo.nombre}". Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await tipoHabitacionService.eliminar(tipo.id_tipo);
      exito('Tipo de habitación eliminado');
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: hay habitaciones de este tipo"
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Configuración</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Tipos de habitación</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
        >
          <Plus size={16} /> Nuevo tipo
        </button>
      </div>

      {/* Búsqueda */}
      <div className="relative mt-8">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-marino/40" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
          placeholder="Buscar por nombre o descripción..."
          className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
        />
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-6 py-4 font-medium">Nombre</th>
              <th className="px-6 py-4 font-medium">Descripción</th>
              <th className="px-6 py-4 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-marino/50">No se encontraron tipos de habitación.</td>
              </tr>
            ) : (
              visibles.map((tipo) => (
                <tr key={tipo.id_tipo} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                  <td className="px-6 py-4 font-medium">{tipo.nombre}</td>
                  <td className="px-6 py-4">{tipo.descripcion || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => abrirEditar(tipo)} className="text-marino/60 hover:text-dorado" title="Editar">
                        <Pencil size={18} />
                      </button>
                      <button onClick={() => eliminar(tipo)} className="text-marino/60 hover:text-red-600" title="Eliminar">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación y total */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs uppercase tracking-widest text-marino/50">
          {filtrados.length} {filtrados.length === 1 ? 'tipo' : 'tipos'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar tipo' : 'Nuevo tipo'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          <div>
            <label className={ESTILO_ETIQUETA}>Nombre *</label>
            <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={30} placeholder="Ej: Suite" />
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>Descripción</label>
            <textarea name="descripcion" value={formulario.descripcion} onChange={cambiarCampo} className={ESTILO_CAMPO} rows={3} maxLength={255} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Crear tipo'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default TiposHabitacion;