/**
 * Servicio genérico para realizar peticiones HTTP (GET, POST, PATCH, DELETE)
 * Este archivo centraliza la lógica de comunicación con el backend (JSON Server).
 */

const BASE_URL = 'http://localhost:3000'; // Ajustado al puerto 3000 del servidor configurado

/**
 * Obtiene información de un endpoint específico
 * @param {string} endpoint - El recurso a consultar (ej: 'attractions')
 * @returns {Promise<any>} - La respuesta en formato JSON
 */
async function getinfo(endpoint) {
    try {
        const peticion = await fetch(`${BASE_URL}/${endpoint}`);
        const info = await peticion.json();
        return info;
    } catch (error) {
        console.error('Error en GET:', error);
    }
}

/**
 * Crea un nuevo registro en el servidor
 * @param {string} endpoint - El recurso donde se guardará (ej: 'attractions')
 * @param {object} data - El objeto con la información a guardar
 * @returns {Promise<any>} - El registro creado
 */
async function postinfo(endpoint, data) {
    try {
        const peticion = await fetch(`${BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        const info = await peticion.json();
        return info;
    } catch (error) {
        console.error('Error en POST:', error);
    }
}

/**
 * Actualiza parcialmente un registro existente
 * @param {string} endpoint - El recurso con el ID (ej: 'attractions/1')
 * @param {object} data - Los campos a actualizar
 * @returns {Promise<any>} - El registro actualizado
 */
async function patchinfo(endpoint, data) {
    try {
        const peticion = await fetch(`${BASE_URL}/${endpoint}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        const info = await peticion.json();
        return info;
    } catch (error) {
        console.error('Error en PATCH:', error);
    }
}

/**
 * Elimina un registro del servidor
 * @param {string} endpoint - El recurso con el ID a eliminar (ej: 'attractions/1')
 * @returns {Promise<any>} - Confirmación de la eliminación
 */
async function deleteinfo(endpoint) {
    try {
        const peticion = await fetch(`${BASE_URL}/${endpoint}`, {
            method: 'DELETE'
        });
        // Algunos servidores no retornan JSON en un DELETE (204 No Content)
        if (peticion.status === 204) return true;
        const info = await peticion.json();
        return info;
    } catch (error) {
        console.error('Error en DELETE:', error);
        throw error;
    }
}

export { getinfo, postinfo, patchinfo, deleteinfo };