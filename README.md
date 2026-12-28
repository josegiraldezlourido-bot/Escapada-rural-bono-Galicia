# Escapadas Bono Galicia

Escaparate independiente de 50 alojamientos gallegos con calculadora del Bono Turismo, filtros y mapa. No hay pagos ni reservas internas: cada ficha deriva a la web o al WhatsApp del alojamiento.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # cálculo del bono, filtros, URL y coherencia de datos (Node 22.18 o superior)
npm run typecheck && npm run lint && npm run build
```

## Precios automáticos

1. Crea una cuenta en [SerpApi](https://serpapi.com/manage-api-key) y copia la clave. 50 alojamientos al día son 1.500 consultas al mes o más; el plan gratuito da 250.
2. Con esta carpeta como raíz del repositorio de GitHub: *Settings → Secrets and variables → Actions → New repository secret*, nombre `SERPAPI_KEY`.
3. Pruébalo en *Actions → Sincronizar precios → Run workflow*. Después se ejecuta solo cada madrugada y guarda los cambios en `src/data/livePrices.json`.
4. Con Vercel Cron: renombra `vercel.example.json` a `vercel.json`, define en Vercel `CRON_SECRET` y `GITHUB_DISPATCH_TOKEN`, y borra `schedule` del workflow. `SERPAPI_KEY` sigue en GitHub.
5. Las claves nunca van en el código: en local, copia `.env.example` a `.env.local` (Git lo ignora).

## Antes de publicar

1. **Datos** (`src/data/galiciaHotels.ts`): 50 alojamientos reales que han figurado como adheridos entre 2020 y 2025. Cada ficha lleva en un comentario la fuente de la adhesión y del precio. Confirma con cada alojamiento que sigue adherido. Su precio es solo la tarifa de referencia: se usa mientras no haya uno sincronizado. `whatsapp` solo se rellena si el alojamiento lo publica en su web; sin él, la ficha oculta el botón.
2. **Fotos**: son de archivo y no muestran los alojamientos. Las propias van en `public/images` y se registran en `src/data/photos.ts` (los pasos están al principio de `galiciaHotels.ts`).
3. **Contacto y titular** (`src/data/legalConfig.ts`): nombre, NIF, domicilio, correo y dominio. El formulario de alta prepara un correo; no hay servidor.
4. **Bono** (`src/lib/bono.ts`): importes en `BONOS`. El texto de "Cómo se calcula" cita la convocatoria de 2025 (90 € el viajero y 60 € la Xunta por cada bono de 150 €). Revísalo con cada convocatoria.
5. **Destacados**: `destacado: true` los coloca primero con su distintivo. Si pasan a ser de pago, el distintivo debe decir que es publicidad.

## Antes de pedir la revisión de AdSense

1. **Dominio propio**: la web publicada en tu dominio, con `NEXT_PUBLIC_ADSENSE_CLIENT_ID` definido antes del build. Tras la aprobación, pon el `slotId` en `src/data/adsConfig.ts`.
2. **Páginas legales**: rellena los datos entre corchetes en `src/data/legalConfig.ts` (el build avisa de los que falten) y pide a un profesional que revise los textos.
3. **`robots.txt`**: que no bloquee a `Googlebot` ni a `Mediapartners-Google`. Ahora no hay archivo, así que todo está permitido.

## Piezas

| Qué | Dónde |
| --- | --- |
| Estado, favoritos y sincronización con la URL | `src/store/useEscapadas.ts` |
| Cálculo, mensaje de reserva y enlaces | `src/lib/bono.ts` |
| Precios sincronizados | `scripts/sync-prices.ts`, `src/lib/precios.ts`, `src/data/livePrices.json` |
| Páginas legales | `src/data/legalConfig.ts`, `src/app/{aviso-legal,privacidad,cookies}/page.tsx` |
| Consentimiento de cookies | `src/components/CookieBanner.tsx`, `src/lib/consentimiento.ts` |
| Publicidad | `src/data/adsConfig.ts`, `src/components/AdBanner.tsx` |
| Filtros | `src/lib/filters.ts` |
| Paleta y tipografía | `src/app/globals.css`, `src/app/layout.tsx` |
| Componentes | `src/components/` |

El mapa usa MapLibre con teselas de [OpenFreeMap](https://openfreemap.org) y un estilo propio (`public/map-style.json`). Las fotos se sirven y redimensionan desde el CDN de Unsplash.
