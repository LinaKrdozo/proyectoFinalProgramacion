// pages/Reservas.jsx
// Reservas: tabla con filtros, detalle, y formulario con varias habitaciones y total en vivo.

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Eye, X } from 'lucide-react';
import { reservaService, clienteService, hotelService, habitacionService } from '../services/crudService';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Paginacion from '../components/Paginacion';
import { formatoMoneda, formatoFecha } from '../utils/formato';
import { confirmar, exito, advertencia, mostrarError } from '../utils/alertas';

const POR_PAGINA = 6;
const FILA_VACIA = { id_hotel: '', id_habitacion: '', precio: '' };
const FORMULARIO_VACIO = {
  id_cliente: '',
  nombre_huesped: '',
  fecha_inicio: '',
  fecha_fin: '',
  habitaciones: [FILA_VACIA],
};
const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado disabled:bg-arena';
const ESTILO_ETIQUETA = 'block text-xs font-medium uppercase tracking-widest text-marino/70';

// Fecha de hoy como texto 'AAAA-MM-DD' (el mismo formato que usa MySQL)
const HOY = new Date().toLocaleDateString('en-CA');

// Noches entre dos fechas: del 20 al 23 son 3 noches
function calcularNoches(inicio, fin) {
  if (!inicio || !fin) return 0;
  const dias = (new Date(fin) - new Date(inicio)) / (1000 * 60 * 60 * 24);
  return dias > 0 ? Math.round(dias) : 0;
}

// El estado no se guarda en la base: se calcula comparando las fechas con hoy
function estadoReserva(reserva) {
  if (reserva.fecha_fin < HOY) return 'Finalizada';
  if (reserva.fecha_inicio <= HOY) return 'En curso';
  return 'Próxima';
}

const COLOR_ESTADO = {
  Próxima: 'bg-dorado text-white',
  'En curso': 'bg-green-700 text-white',
  Finalizada: 'bg-gray-200 text-marino/70',
};

function Reservas() {
  const { usuario, esAdmin } = useAuth();
  const puedeEditar = ['admin', 'usuario'].includes(usuario.rol);

  // Datos del backend
  const [reservas, setReservas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [hoteles, setHoteles] = useState([]);
  const [habitaciones, setHabitaciones] = useState([]);

  // Filtros y paginación
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [pagina, setPagina] = useState(1);

  // Formulario
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  // Detalle (la reserva que se está viendo con el ojo)
  const [detalle, setDetalle] = useState(null);

  // ---------- Cargar datos ----------
  async function cargarReservas() {
    try {
      setReservas(await reservaService.listar());
    } catch (error) {
      mostrarError(error);
    }
  }

  useEffect(() => {
    async function cargarTodo() {
      try {
        const [listaReservas, listaClientes, listaHoteles, listaHabitaciones] = await Promise.all([
          reservaService.listar(),
          clienteService.listar(),
          hotelService.listar(),
          habitacionService.listar(),
        ]);
        setReservas(listaReservas);
        setClientes(listaClientes);
        setHoteles(listaHoteles);
        setHabitaciones(listaHabitaciones);
      } catch (error) {
        mostrarError(error);
      }
    }
    cargarTodo();
  }, []);

  // ---------- Filtros y paginación ----------
  const texto = busqueda.trim().toLowerCase();
  const filtradas = reservas.filter((reserva) => {
    const coincideTexto =
      reserva.cliente.toLowerCase().includes(texto) ||
      (reserva.nombre_huesped || '').toLowerCase().includes(texto);
    const coincideEstado = filtroEstado === '' || estadoReserva(reserva) === filtroEstado;
    return coincideTexto && coincideEstado;
  });
  const totalPaginas = Math.ceil(filtradas.length / POR_PAGINA);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const visibles = filtradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  // ---------- Cálculos del formulario (se actualizan mientras se escribe) ----------
  const clienteElegido = clientes.find((c) => c.id_cliente === Number(formulario.id_cliente));
  const esAgencia = clienteElegido?.tipo_cliente === 'AGENCIA';
  const noches = calcularNoches(formulario.fecha_inicio, formulario.fecha_fin);
  const total = formulario.habitaciones.reduce((suma, fila) => suma + (Number(fila.precio) || 0), 0);

  // ---------- Abrir formulario y detalle ----------
  function abrirCrear() {
    setEditandoId(null);
    setFormulario(FORMULARIO_VACIO);
    setModalAbierto(true);
  }

  async function abrirEditar(reserva) {
    try {
      // La lista no trae las habitaciones; se pide la reserva completa
      const completa = await reservaService.obtener(reserva.id_reserva);
      setEditandoId(reserva.id_reserva);
      setFormulario({
        id_cliente: completa.id_cliente,
        nombre_huesped: completa.nombre_huesped || '',
        fecha_inicio: completa.fecha_inicio,
        fecha_fin: completa.fecha_fin,
        habitaciones: completa.habitaciones.map((h) => ({
          id_hotel: h.id_hotel,
          id_habitacion: h.id_habitacion,
          precio: Number(h.precio),
        })),
      });
      setModalAbierto(true);
    } catch (error) {
      mostrarError(error);
    }
  }

  async function verDetalle(reserva) {
    try {
      setDetalle(await reservaService.obtener(reserva.id_reserva));
    } catch (error) {
      mostrarError(error);
    }
  }

  // ---------- Campos del formulario ----------
  function cambiarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  // Cambia un campo de UNA fila de habitaciones
  function cambiarFila(indice, campo, valor) {
    const filas = formulario.habitaciones.map((fila, i) => {
      if (i !== indice) return fila; // las demás filas quedan igual
      const nueva = { ...fila, [campo]: valor };
      if (campo === 'id_hotel') nueva.id_habitacion = ''; // si cambia el hotel, se borra la habitación
      return nueva;
    });
    setFormulario({ ...formulario, habitaciones: filas });
  }

  function agregarFila() {
    setFormulario({ ...formulario, habitaciones: [...formulario.habitaciones, FILA_VACIA] });
  }

  function quitarFila(indice) {
    setFormulario({
      ...formulario,
      habitaciones: formulario.habitaciones.filter((_, i) => i !== indice),
    });
  }

  // Habitaciones que se pueden elegir en una fila: las del hotel elegido,
  // sin las que ya se eligieron en otras filas
  function opcionesHabitacion(indice) {
    const fila = formulario.habitaciones[indice];
    const elegidasEnOtras = formulario.habitaciones
      .filter((_, i) => i !== indice)
      .map((f) => Number(f.id_habitacion));
    return habitaciones.filter(
      (h) => h.id_hotel === Number(fila.id_hotel) && !elegidasEnOtras.includes(h.id_habitacion)
    );
  }

  // ---------- Guardar ----------
  async function guardar(evento) {
    evento.preventDefault();

    // Validación en el frontend (las mismas reglas del backend)
    if (!formulario.id_cliente) return advertencia('Elige el cliente.');
    if (!formulario.fecha_inicio || !formulario.fecha_fin) {
      return advertencia('Las fechas de llegada y salida son obligatorias.');
    }
    if (noches <= 0) return advertencia('La fecha de salida debe ser posterior a la de llegada.');
    if (esAgencia && !formulario.nombre_huesped.trim()) {
      return advertencia('Las agencias deben indicar el nombre del huésped.');
    }
    if (formulario.habitaciones.length === 0) return advertencia('Agrega al menos una habitación.');
    const hayIncompleta = formulario.habitaciones.some(
      (f) => !f.id_habitacion || f.precio === '' || Number(f.precio) < 0
    );
    if (hayIncompleta) return advertencia('Cada habitación debe tener hotel, número y un precio válido.');

    const confirmado = await confirmar({
      titulo: editandoId ? '¿Guardar los cambios?' : '¿Registrar la reserva?',
      texto: `${noches} noche(s) · ${formulario.habitaciones.length} habitación(es) · Total ${formatoMoneda(total)}`,
    });
    if (!confirmado) return;

    try {
      const datos = {
        id_cliente: Number(formulario.id_cliente),
        nombre_huesped: formulario.nombre_huesped.trim(),
        fecha_inicio: formulario.fecha_inicio,
        fecha_fin: formulario.fecha_fin,
        habitaciones: formulario.habitaciones.map((f) => ({
          id_habitacion: Number(f.id_habitacion),
          precio: Number(f.precio),
        })),
      };
      if (editandoId) {
        await reservaService.actualizar(editandoId, datos);
        exito('Reserva actualizada');
      } else {
        await reservaService.crear(datos);
        exito('Reserva registrada');
      }
      setModalAbierto(false);
      cargarReservas();
    } catch (error) {
      mostrarError(error); // ej: "Habitaciones ocupadas en esas fechas: 401 (Hotel Mirador del Otún)"
    }
  }

  // ---------- Eliminar ----------
  async function eliminar(reserva) {
    const confirmado = await confirmar({
      titulo: '¿Estás seguro?',
      texto: `Se eliminará la reserva #${reserva.id_reserva} de ${reserva.cliente} con todas sus habitaciones. Esta acción no se puede deshacer.`,
      textoBoton: 'Sí, eliminar',
      peligro: true,
    });
    if (!confirmado) return;

    try {
      await reservaService.eliminar(reserva.id_reserva);
      exito('Reserva eliminada');
      cargarReservas();
    } catch (error) {
      mostrarError(error);
    }
  }

  // ---------- Pantalla ----------
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-dorado">Gestión</p>
          <h1 className="mt-1 text-3xl font-light uppercase tracking-widest text-marino">Reservas</h1>
          <div className="mt-3 h-px w-12 bg-dorado" />
        </div>
        {puedeEditar && (
          <button
            onClick={abrirCrear}
            className="flex items-center gap-2 bg-marino px-5 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro"
          >
            <Plus size={16} /> Nueva reserva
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
            placeholder="Buscar por cliente o huésped..."
            className="w-full border border-marino/20 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-dorado"
          />
        </div>
        <select
          value={filtroEstado}
          onChange={(e) => { setFiltroEstado(e.target.value); setPagina(1); }}
          className="border border-marino/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-dorado"
        >
          <option value="">Todos los estados</option>
          <option value="Próxima">Próximas</option>
          <option value="En curso">En curso</option>
          <option value="Finalizada">Finalizadas</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="mt-6 overflow-x-auto bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
              <th className="px-5 py-4 font-medium">#</th>
              <th className="px-5 py-4 font-medium">Cliente</th>
              <th className="px-5 py-4 font-medium">Huésped</th>
              <th className="px-5 py-4 font-medium">Llegada</th>
              <th className="px-5 py-4 font-medium">Salida</th>
              <th className="px-5 py-4 font-medium">Hab.</th>
              <th className="px-5 py-4 font-medium">Total</th>
              <th className="px-5 py-4 font-medium">Estado</th>
              <th className="px-5 py-4 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-10 text-center text-marino/50">No se encontraron reservas.</td>
              </tr>
            ) : (
              visibles.map((reserva) => {
                const estado = estadoReserva(reserva);
                return (
                  <tr key={reserva.id_reserva} className="border-b border-marino/5 last:border-0 hover:bg-arena/60">
                    <td className="px-5 py-4 text-marino/50">{reserva.id_reserva}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{reserva.cliente}</p>
                      <p className="text-[10px] uppercase tracking-widest text-marino/50">{reserva.tipo_cliente}</p>
                    </td>
                    <td className="px-5 py-4">{reserva.nombre_huesped || <span className="text-marino/40">El mismo cliente</span>}</td>
                    <td className="px-5 py-4">{formatoFecha(reserva.fecha_inicio)}</td>
                    <td className="px-5 py-4">{formatoFecha(reserva.fecha_fin)}</td>
                    <td className="px-5 py-4 text-center">{reserva.num_habitaciones}</td>
                    <td className="px-5 py-4 font-medium">{formatoMoneda(reserva.total)}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 text-[10px] uppercase tracking-widest ${COLOR_ESTADO[estado]}`}>{estado}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-3">
                        <button onClick={() => verDetalle(reserva)} className="text-marino/60 hover:text-dorado" title="Ver detalle">
                          <Eye size={18} />
                        </button>
                        {puedeEditar && (
                          <button onClick={() => abrirEditar(reserva)} className="text-marino/60 hover:text-dorado" title="Editar">
                            <Pencil size={18} />
                          </button>
                        )}
                        {esAdmin && (
                          <button onClick={() => eliminar(reserva)} className="text-marino/60 hover:text-red-600" title="Eliminar">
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
          {filtradas.length} {filtradas.length === 1 ? 'reserva' : 'reservas'}
        </p>
        <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} onCambiar={setPagina} />
      </div>

      {/* ---------- Ventana: formulario ---------- */}
      <Modal
        abierto={modalAbierto}
        titulo={editandoId ? `Editar reserva #${editandoId}` : 'Nueva reserva'}
        onCerrar={() => setModalAbierto(false)}
        ancho="max-w-3xl"
      >
        <form onSubmit={guardar} className="space-y-6">
          {/* Cliente y huésped */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={ESTILO_ETIQUETA}>Cliente *</label>
              <select name="id_cliente" value={formulario.id_cliente} onChange={cambiarCampo} className={ESTILO_CAMPO}>
                <option value="">Selecciona un cliente</option>
                {clientes.map((c) => (
                  <option key={c.id_cliente} value={c.id_cliente}>
                    {c.nombre} ({c.tipo_cliente === 'AGENCIA' ? 'Agencia' : 'Particular'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>{esAgencia ? 'Nombre del huésped *' : 'Nombre del huésped'}</label>
              <input name="nombre_huesped" value={formulario.nombre_huesped} onChange={cambiarCampo} className={ESTILO_CAMPO} maxLength={100} />
              <p className="mt-1 text-xs text-marino/50">
                {esAgencia ? 'Obligatorio: la agencia reserva para otra persona.' : 'Solo si reserva para otra persona.'}
              </p>
            </div>
          </div>

          {/* Fechas */}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className={ESTILO_ETIQUETA}>Llegada *</label>
              <input type="date" name="fecha_inicio" value={formulario.fecha_inicio} onChange={cambiarCampo} className={ESTILO_CAMPO} />
            </div>
            <div>
              <label className={ESTILO_ETIQUETA}>Salida *</label>
              <input type="date" name="fecha_fin" value={formulario.fecha_fin} onChange={cambiarCampo} min={formulario.fecha_inicio} className={ESTILO_CAMPO} />
            </div>
            <div className="flex items-end">
              <p className="pb-3 text-sm text-marino/70">
                {noches > 0 ? `${noches} ${noches === 1 ? 'noche' : 'noches'}` : 'Elige las fechas'}
              </p>
            </div>
          </div>

          {/* Habitaciones */}
          <div>
            <div className="flex items-center justify-between">
              <label className={ESTILO_ETIQUETA}>Habitaciones *</label>
              <button type="button" onClick={agregarFila} className="flex items-center gap-1 text-xs uppercase tracking-widest text-dorado hover:underline">
                <Plus size={14} /> Agregar habitación
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {formulario.habitaciones.map((fila, indice) => (
                <div key={indice} className="grid grid-cols-12 items-center gap-3 bg-arena/60 p-3">
                  <select
                    value={fila.id_hotel}
                    onChange={(e) => cambiarFila(indice, 'id_hotel', e.target.value)}
                    className="col-span-5 border border-marino/20 bg-white px-3 py-2 text-sm outline-none focus:border-dorado"
                  >
                    <option value="">Hotel</option>
                    {hoteles.map((h) => (
                      <option key={h.id_hotel} value={h.id_hotel}>{h.nombre}</option>
                    ))}
                  </select>
                  <select
                    value={fila.id_habitacion}
                    onChange={(e) => cambiarFila(indice, 'id_habitacion', e.target.value)}
                    disabled={!fila.id_hotel}
                    className="col-span-3 border border-marino/20 bg-white px-3 py-2 text-sm outline-none focus:border-dorado disabled:bg-arena"
                  >
                    <option value="">Habitación</option>
                    {opcionesHabitacion(indice).map((h) => (
                      <option key={h.id_habitacion} value={h.id_habitacion}>{h.codigo} · {h.tipo}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={fila.precio}
                    onChange={(e) => cambiarFila(indice, 'precio', e.target.value)}
                    placeholder="Precio"
                    className="col-span-3 border border-marino/20 bg-white px-3 py-2 text-sm outline-none focus:border-dorado"
                  />
                  <button
                    type="button"
                    onClick={() => quitarFila(indice)}
                    disabled={formulario.habitaciones.length === 1}
                    className="col-span-1 flex justify-center text-marino/50 hover:text-red-600 disabled:opacity-20"
                    title="Quitar"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Total en vivo */}
          <div className="flex items-center justify-between border-t border-marino/10 pt-4">
            <p className="text-xs uppercase tracking-widest text-marino/60">
              Total de la reserva
              <span className="ml-2 normal-case tracking-normal text-marino/40">(precio por habitación para toda la estadía)</span>
            </p>
            <p className="font-titulo text-2xl font-light text-marino">{formatoMoneda(total)}</p>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalAbierto(false)} className="px-5 py-2.5 text-xs uppercase tracking-widest text-marino/60 hover:text-marino">
              Cancelar
            </button>
            <button type="submit" className="bg-marino px-6 py-2.5 text-xs uppercase tracking-widest text-white transition hover:bg-marino-claro">
              {editandoId ? 'Guardar cambios' : 'Registrar reserva'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ---------- Ventana: detalle ---------- */}
      <Modal
        abierto={detalle !== null}
        titulo={detalle ? `Reserva #${detalle.id_reserva}` : ''}
        onCerrar={() => setDetalle(null)}
        ancho="max-w-2xl"
      >
        {detalle && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className={ESTILO_ETIQUETA}>Cliente</p>
                <p className="mt-1 font-medium">{detalle.cliente}</p>
                <p className="text-xs text-marino/50">{detalle.tipo_cliente}</p>
              </div>
              <div>
                <p className={ESTILO_ETIQUETA}>Huésped</p>
                <p className="mt-1">{detalle.nombre_huesped || 'El mismo cliente'}</p>
              </div>
              <div>
                <p className={ESTILO_ETIQUETA}>Estadía</p>
                <p className="mt-1">
                  {formatoFecha(detalle.fecha_inicio)} → {formatoFecha(detalle.fecha_fin)}
                </p>
                <p className="text-xs text-marino/50">{calcularNoches(detalle.fecha_inicio, detalle.fecha_fin)} noche(s)</p>
              </div>
              <div>
                <p className={ESTILO_ETIQUETA}>Registrada por</p>
                <p className="mt-1">{detalle.registrado_por}</p>
              </div>
            </div>

            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
                  <th className="py-2 font-medium">Habitación</th>
                  <th className="py-2 font-medium">Hotel</th>
                  <th className="py-2 font-medium">Tipo</th>
                  <th className="py-2 text-right font-medium">Precio</th>
                </tr>
              </thead>
              <tbody>
                {detalle.habitaciones.map((h) => (
                  <tr key={h.id_detalle} className="border-b border-marino/5">
                    <td className="py-2 font-titulo text-base">{h.codigo}</td>
                    <td className="py-2">{h.hotel}</td>
                    <td className="py-2">{h.tipo}</td>
                    <td className="py-2 text-right">{formatoMoneda(h.precio)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between border-t border-marino/10 pt-4">
              <p className="text-xs uppercase tracking-widest text-marino/60">Total</p>
              <p className="font-titulo text-2xl font-light">{formatoMoneda(detalle.total)}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Reservas;