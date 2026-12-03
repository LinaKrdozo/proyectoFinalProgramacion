// pages/Categorias.jsx
// CRUD de categorías (solo admin): tabla con búsqueda y paginación, y formulario en una ventana.

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { categoriaService } from '../services/crudService';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 5;
const FORMULARIO_VACIO = { nombre: '', tipo_iva: '', descripcion: '' };
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  async function cargarDatos() {
    try {
      setCategorias(await categoriaService.listar());
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // Búsqueda y paginación
  const texto = busqueda.trim().toLowerCase();
  const filtradas = categorias.filter(
    (categoria) =>
      categoria.nombre.toLowerCase().includes(texto) ||
      (categoria.descripcion || '').toLowerCase().includes(texto)
  );
  const totalPaginas = Math.ceil(filtradas.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(categoria) {
    setEditandoId(categoria.id_categoria);
    setFormulario({
      nombre: categoria.nombre,
      tipo_iva: categoria.tipo_iva,
      descripcion: categoria.descripcion || '',
    });
    setModalAbierto(true);
  }

  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function guardar(evento) {
    evento.preventDefault();

    // Validación en el frontend
    const iva = Number(formulario.tipo_iva);
    if (!formulario.nombre.trim() || formulario.tipo_iva === '') {
      advertencia('El nombre y el IVA son obligatorios.');
      return;
    }
    if (isNaN(iva) || iva < 0 || iva > 100) {
      advertencia('El IVA debe ser un número entre 0 y 100.');
      return;
    }

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Crear la categoría?',
      texto: formulario.nombre,
    });
    if (!confirmado) return;

    try {
      const datos = { ...formulario, tipo_iva: iva };
      if (editandoId) {
        await categoriaService.actualizar(editandoId, datos);
        exito('Categoría actualizada');
      } else {
        await categoriaService.crear(datos);
        exito('Categoría creada');
      }
      setModalAbierto(false);
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "Ya existe una categoría con ese nombre"
    }
  }

  async function eliminar(categoria) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará la categoría "${categoria.nombre}". Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await categoriaService.eliminar(categoria.id_categoria);
      exito('Categoría eliminada');
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: hay hoteles con esta categoría"
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Configuración</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Categorías</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
        >
          <Plus size={16} /> Nueva categoría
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
              <th className="px-6 py-4 font-medium">IVA</th>
              <th className="px-6 py-4 font-medium">Descripción</th>
              <th className="px-6 py-4 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-marino/50">No se encontraron categorías.</td>
              </tr>
            ) : (
              visibles.map((categoria) => (
                <tr key={categoria.id_categoria} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                  <td className="px-6 py-4 font-medium">{categoria.nombre}</td>
                  <td className="px-6 py-4">{Number(categoria.tipo_iva)} %</td>
                  <td className="px-6 py-4">{categoria.descripcion || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => abrirEditar(categoria)} className="text-marino/60 hover:text-dorado" title="Editar">
                        <Pencil size={18} />
                      </button>
                      <button onClick={() => eliminar(categoria)} className="text-marino/60 hover:text-red-600" title="Eliminar">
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
          {filtradas.length} {filtradas.length === 1 ? 'categoría' : 'categorías'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar categoría' : 'Nueva categoría'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className={ESTILO_ETIQUETA}>Nombre *</label>
              <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={50} placeholder="Ej: 3 estrellas" />
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>IVA (%) *</label>
              <input type="number" name="tipo_iva" value={formulario.tipo_iva} onChange={cambiarCampo} className={ESTILO_CAMPO} min={0} max={100} step="0.01" />
            </div>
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
              {editandoId ? 'Guardar cambios' : 'Crear categoría'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Categorias;