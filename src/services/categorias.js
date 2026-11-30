import { get } from './api'

export const listarCategorias = () => get('/api/v1/categorias')