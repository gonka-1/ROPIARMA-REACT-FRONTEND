// Convierte el nombre de la BD ("Frutas Frescas") en el slug de la ruta ("frutas")
export function obtenerSlug(nombre = '') {
  const texto = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (texto.includes('fruta')) return 'frutas'
  if (texto.includes('verdura')) return 'verduras'
  if (texto.includes('organico')) return 'organicos'
  if (texto.includes('lacteo')) return 'lacteos'
  return texto.replace(/\s+/g, '-')
}