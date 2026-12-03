// pages/Clientes.jsx
// CRUD de clientes. Admin y usuario crean y editan; solo admin elimina.

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { clienteService } from '../services/crudService';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 5;
const TIPOS_DOCUMENTO = ['CC', 'CE', 'NIT', 'PASAPORTE']; // los mismos del ENUM del schema.sql
const FORMULARIO_VACIO = {
  tipo_cliente: 'PARTICULAR',
  tipo_documento: 'CC',
  numero_documento: '',
  nombre: '',
  direccion: '',
  telefono: '',
};
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

function Clientes() {
  const { usuario, esAdmin } = useAuth();
  const puedeEditar = ['admin', 'usuario'].includes(usuario.rol); // igual que en las rutas del backend

  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  async function cargarDatos() {
    try {
      setClientes(await clienteService.listar());
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // Búsqueda, filtro y paginación
  const texto = busqueda.trim().toLowerCase();
  const filtrados = clientes.filter((cliente) => {
    const coincideTexto =
      cliente.nombre.toLowerCase().includes(texto) ||
      cliente.numero_documento.toLowerCase().includes(texto);
    const coincideTipo = filtroTipo === '' || cliente.tipo_cliente === filtroTipo;
    return coincideTexto && coincideTipo;
  });
  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(cliente) {
    setEditandoId(cliente.id_cliente);
    setFormulario({
      tipo_cliente: cliente.tipo_cliente,
      tipo_documento: cliente.tipo_documento,
      numero_documento: cliente.numero_documento,
      nombre: cliente.nombre,
      direccion: cliente.direccion || '',
      telefono: cliente.telefono || '',
    });
    setModalAbierto(true);
  }

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    const nuevo = { ...formulario, [name]: value };

    // Al cambiar el tipo de cliente, se sugiere el documento más común
    if (name === 'tipo_cliente') {
      nuevo.tipo_documento = value === 'AGENCIA' ? 'NIT' : 'CC';
    }
    setFormulario(nuevo);
  }

  async function guardar(evento) {
    evento.preventDefault();

    if (!formulario.numero_documento.trim() || !formulario.nombre.trim()) {
      advertencia('El número de documento y el nombre son obligatorios.');
      return;
    }

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Registrar el cliente?',
      texto: formulario.nombre,
    });
    if (!confirmado) return;

    try {
      if (editandoId) {
        await clienteService.actualizar(editandoId, formulario);
        exito('Cliente actualizado');
      } else {
        await clienteService.crear(formulario);
        exito('Cliente registrado');
      }
      setModalAbierto(false);
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "Ya existe un cliente con ese documento"
    }
  }

  async function eliminar(cliente) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará el cliente "${cliente.nombre}". Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await clienteService.eliminar(cliente.id_cliente);
      exito('Cliente eliminado');
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: el cliente tiene reservas"
    }
  }

  const esAgencia = formulario.tipo_cliente === 'AGENCIA';

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Gestión</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Clientes</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        {puedeEditar && (
          <button
            onClick={abrirCrear}
            className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
          >
            <Plus size={16} /> Nuevo cliente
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
            placeholder="Buscar por nombre o documento..."
            className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
          />
        </div>
        <select
          value={filtroTipo}
          onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado"
        >
          <option value="">Todos los tipos</option>
          <option value="PARTICULAR">Particulares</option>
          <option value="AGENCIA">Agencias</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-6 py-4 font-medium">Nombre</th>
              <th className="px-6 py-4 font-medium">Tipo</th>
              <th className="px-6 py-4 font-medium">Documento</th>
              <th className="px-6 py-4 font-medium">Teléfono</th>
              <th className="px-6 py-4 font-medium">Dirección</th>
              {puedeEditar && <th className="px-6 py-4 text-right font-medium">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-marino/50">No se encontraron clientes.</td>
              </tr>
            ) : (
              visibles.map((cliente) => (
                <tr key={cliente.id_cliente} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                  <td className="px-6 py-4 font-medium">{cliente.nombre}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-[10px] uppercase tracking-widest ${
                        cliente.tipo_cliente === 'AGENCIA' ? 'bg-marino text-white' : 'bg-arena text-marino'
                      }`}
                    >
                      {cliente.tipo_cliente}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-marino/50">{cliente.tipo_documento}</span> {cliente.numero_documento}
                  </td>
                  <td className="px-6 py-4">{cliente.telefono || '—'}</td>
                  <td className="px-6 py-4">{cliente.direccion || '—'}</td>
                  {puedeEditar && (
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => abrirEditar(cliente)} className="text-marino/60 hover:text-dorado" title="Editar">
                          <Pencil size={18} />
                        </button>
                        {esAdmin && (
                          <button onClick={() => eliminar(cliente)} className="text-marino/60 hover:text-red-600" title="Eliminar">
                            <Trash2 size={18} />
                          </button>
                        )}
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
          {filtrados.length} {filtrados.length === 1 ? 'cliente' : 'clientes'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar cliente' : 'Nuevo cliente'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          <div>
            <label className={ESTILO_ETIQUETA}>Tipo de cliente *</label>
            <select name="tipo_cliente" value={formulario.tipo_cliente} onChange={cambiarCampo} className={ESTILO_CAMPO}>
              <option value="PARTICULAR">Particular</option>
              <option value="AGENCIA">Agencia de viajes</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={ESTILO_ETIQUETA}>Documento *</label>
              <select name="tipo_documento" value={formulario.tipo_documento} onChange={cambiarCampo} className={ESTILO_CAMPO}>
                {TIPOS_DOCUMENTO.map((tipo) => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className={ESTILO_ETIQUETA}>Número *</label>
              <input name="numero_documento" value={formulario.numero_documento} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={20} />
            </div>
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>{esAgencia ? 'Nombre de la agencia *' : 'Nombre completo *'}</label>
            <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={100} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={ESTILO_ETIQUETA}>Teléfono</label>
              <input name="telefono" value={formulario.telefono} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={20} />
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>Dirección</label>
              <input name="direccion" value={formulario.direccion} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={150} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Registrar cliente'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Clientes;