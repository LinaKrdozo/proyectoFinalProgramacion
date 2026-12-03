// pages/Usuarios.jsx
// CRUD de usuarios del sistema (solo admin).

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { usuarioService } from '../services/crudService';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import Avatar from '../components/Avatar';
import { formatoFecha } from '../utils/formato';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 5;
const ROLES = ['admin', 'usuario', 'moderador']; // los mismos del ENUM del schema.sql
const COLOR_ROL = {
  admin: 'bg-dorado text-white',
  usuario: 'bg-marino text-white',
  moderador: 'bg-gray-500 text-white',
};
const FORMULARIO_VACIO = { usuario: '', password: '', rol: 'usuario', imagen: '' };
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

function Usuarios() {
  const { usuario: usuarioActual } = useAuth(); // quien está conectado

  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  async function cargarDatos() {
    try {
      setUsuarios(await usuarioService.listar());
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  // Búsqueda, filtro y paginación
  const texto = busqueda.trim().toLowerCase();
  const filtrados = usuarios.filter((u) => {
    const coincideTexto = u.usuario.toLowerCase().includes(texto);
    const coincideRol = filtroRol === '' || u.rol === filtroRol;
    return coincideTexto && coincideRol;
  });
  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(u) {
    setEditandoId(u.id);
    // La contraseña NUNCA llega del backend: el campo empieza vacío
    setFormulario({ usuario: u.usuario, password: '', rol: u.rol, imagen: u.imagen || '' });
    setModalAbierto(true);
  }

  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function guardar(evento) {
    evento.preventDefault();

    // Validación en el frontend (las mismas reglas del middleware validarUsuario)
    const nombre = formulario.usuario.trim();
    if (!nombre) {
      advertencia('El nombre de usuario es obligatorio.');
      return;
    }
    if (nombre.includes(' ')) {
      advertencia('El nombre de usuario no puede tener espacios.');
      return;
    }
    if (!editandoId && !formulario.password) {
      advertencia('La contraseña es obligatoria al crear un usuario.');
      return;
    }
    if (formulario.password && formulario.password.length < 6) {
      advertencia('La contraseña debe tener mínimo 6 caracteres.');
      return;
    }

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Crear el usuario?',
      texto: nombre,
    });
    if (!confirmado) return;

    try {
      const datos = { ...formulario, usuario: nombre };
      if (editandoId) {
        await usuarioService.actualizar(editandoId, datos);
        exito(formulario.password ? 'Usuario y contraseña actualizados' : 'Usuario actualizado');
      } else {
        await usuarioService.crear(datos);
        exito('Usuario creado');
      }
      setModalAbierto(false);
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "Ya existe un usuario con ese nombre"
    }
  }

  async function eliminar(u) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará el usuario "${u.usuario}". Ya no podrá ingresar al sistema.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await usuarioService.eliminar(u.id);
      exito('Usuario eliminado');
      cargarDatos();
    } catch (error) {
      mostrarError(error); // ej: "No se puede eliminar: el usuario tiene reservas registradas"
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Configuración</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Usuarios</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
        >
          <Plus size={16} /> Nuevo usuario
        </button>
      </div>

      {/* Búsqueda y filtro */}
      <div className="mt-8 flex flex-wrap gap-4">
        <div className="relative min-w-60 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-marino/40" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
            placeholder="Buscar por nombre de usuario..."
            className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
          />
        </div>
        <select
          value={filtroRol}
          onChange={(e) => { setFiltroRol(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm capitalize outline-none focus:border-dorado"
        >
          <option value="">Todos los roles</option>
          {ROLES.map((rol) => (
            <option key={rol} value={rol}>{rol}</option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-6 py-4 font-medium">Usuario</th>
              <th className="px-6 py-4 font-medium">Rol</th>
              <th className="px-6 py-4 font-medium">Creado</th>
              <th className="px-6 py-4 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-marino/50">No se encontraron usuarios.</td>
              </tr>
            ) : (
              visibles.map((u) => {
                const esYoMismo = u.id === usuarioActual.id;
                return (
                  <tr key={u.id} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar nombre={u.usuario} imagen={u.imagen} />
                        <span className="font-medium">{u.usuario}</span>
                        {esYoMismo && <span className="text-xs text-dorado">(tú)</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-[10px] uppercase tracking-widest ${COLOR_ROL[u.rol]}`}>{u.rol}</span>
                    </td>
                    <td className="px-6 py-4">{formatoFecha(u.creado_en?.slice(0, 10))}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => abrirEditar(u)} className="text-marino/60 hover:text-dorado" title="Editar">
                          <Pencil size={18} />
                        </button>
                        {/* El admin no puede eliminarse a sí mismo */}
                        {!esYoMismo && (
                          <button onClick={() => eliminar(u)} className="text-marino/60 hover:text-red-600" title="Eliminar">
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación y total */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs uppercase tracking-widest text-marino/50">
          {filtrados.length} {filtrados.length === 1 ? 'usuario' : 'usuarios'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* Formulario */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? 'Editar usuario' : 'Nuevo usuario'}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={guardar} className="space-y-5">
          {/* Vista previa de la foto */}
          <div className="flex items-center gap-4">
            <Avatar nombre={formulario.usuario || '?'} imagen={formulario.imagen} tamano="h-16 w-16 text-2xl" />
            <p className="text-xs text-marino/50">Así se verá en la barra de navegación.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={ESTILO_ETIQUETA}>Usuario *</label>
              <input name="usuario" value={formulario.usuario} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={50} autoComplete="off" />
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>Rol *</label>
              <select name="rol" value={formulario.rol} onChange={cambiarCampo} className={`${ESTILO_CAMPO} capitalize`}>
                {ROLES.map((rol) => (
                  <option key={rol} value={rol}>{rol}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>{editandoId ? 'Nueva contraseña' : 'Contraseña *'}</label>
            <input type="password" name="password" value={formulario.password} onChange={cambiarCampo} className={ESTILO_CAMPO} autoComplete="new-password" />
            <p className="mt-1 text-xs text-marino/50">
              {editandoId ? 'Déjala vacía para no cambiarla. ' : ''}Mínimo 6 caracteres.
            </p>
          </div>
          <div>
            <label className={ESTILO_ETIQUETA}>Foto de perfil (URL)</label>
            <input name="imagen" value={formulario.imagen} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={255} placeholder="https://..." />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Usuarios;