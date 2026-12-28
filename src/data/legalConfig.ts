/** Datos del titular. Aparecen en las páginas legales, la cabecera y el formulario de contacto: basta con cambiarlos aquí. */
export const legalConfig = {
  siteName: "Escapadas Bono Galicia",
  ownerName: "[Nombre o Razón Social]",
  nif: "[NIF/CIF]",
  address: "[Dirección / Municipio, Galicia, España]",
  email: "[tu-email@ejemplo.com]",
  domain: "[https://tudominio.com]",
  lastUpdated: "Diciembre 2026",
};

/** Campos que siguen con el texto de ejemplo entre corchetes. */
export const datosPendientes = Object.entries(legalConfig).flatMap(([campo, valor]) => (valor.startsWith("[") ? campo : []));
