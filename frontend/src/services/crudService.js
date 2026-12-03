import api from './api';

function crearServicio(ruta) {
  return {
    // GET /ruta  (params sirve para filtros, ej: { id_hotel: 2 })
    async listar(params) {
      const respuesta = await api.get(ruta, { params });
      return respuesta.data.data;
    },
    // GET /ruta/:id
    async obtener(id) {
      const respuesta = await api.get(`${ruta}/${id}`);
      return respuesta.data.data;
    },
    // POST /ruta
    async crear(datos) {
      const respuesta = await api.post(ruta, datos);
      return respuesta.data;
    },
    // PUT /ruta/:id
    async actualizar(id, datos) {
      const respuesta = await api.put(`${ruta}/${id}`, datos);
      return respuesta.data;
    },
    // DELETE /ruta/:id
    async eliminar(id) {
      const respuesta = await api.delete(`${ruta}/${id}`);
      return respuesta.data;
    },
  };
}

// Un servicio por cada entidad del backend
export const hotelService = crearServicio('/hoteles');
export const categoriaService = crearServicio('/categorias');
export const tipoHabitacionService = crearServicio('/tipos-habitacion');
export const clienteService = crearServicio('/clientes');
export const habitacionService = crearServicio('/habitaciones');
export const usuarioService = crearServicio('/usuarios');
export const reservaService = crearServicio('/reservas');