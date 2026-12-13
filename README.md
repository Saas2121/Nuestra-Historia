# NUESTRA HISTORIA · 20∞

Bitácora privada y colaborativa (Sergio & Laura). React + Vite + Tailwind + Framer Motion + Lucide + Supabase.

## Correr en local (funciona desde el primer segundo)

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite. PIN inicial: `2020` (editable en ⚙ Configuración).
Sin llaves de Supabase, todo se guarda en `localStorage` de ese dispositivo, con datos de ejemplo (`src/data/initial.js`).

## Activar la nube (ambos celulares sincronizados)

1. Crea un proyecto en https://supabase.com
2. **SQL Editor → New query**: pega todo `supabase.sql` y pulsa **Run** (crea tablas, políticas, tiempo real y el bucket público `memories`).
3. **Project Settings → API**: copia *Project URL* y *anon public key*.
4. Copia `.env.example` a `.env` y pega los valores:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
5. Reinicia `npm run dev`. En ⚙ Configuración verás "Conectado a Supabase".

## Publicarla para los dos celulares

`npm run build` genera `dist/`. Súbela a Vercel, Netlify o Cloudflare Pages
(define las dos variables `VITE_...` en el panel del servicio). Luego "Añadir a pantalla de inicio" en cada celular.

## Estructura

```
src/
  App.jsx               header, temas, navegación (inferior en móvil / superior en desktop)
  lib/store.js          useTable(): Supabase + realtime, o localStorage + INITIAL_DATA
  lib/supabase.js       cliente (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
  lib/auth.js           PIN, sesión (Sergio/Laura), temas
  data/initial.js       INITIAL_DATA de ejemplo
  components/           Login, Album, Projection, Letters, Soundtrack, Passport, Trivia, ui
supabase.sql            tablas + RLS + realtime + bucket
```

## Límites a tener en cuenta

- **El PIN es una puerta visual, no seguridad real.** Las políticas del SQL dejan leer/escribir al rol `anon`, y el PIN vive en el navegador. Mantén la URL privada y no subas tu `.env`. Para seguridad real hace falta Supabase Auth (con dos usuarios) y políticas por usuario.
- **Las cartas de la cápsula se bloquean solo en la interfaz.** El texto llega al navegador aunque la tarjeta aparezca sellada; con las herramientas de desarrollador alguien técnico podría leerlo.
- Los videos se enlazan por URL (YouTube no listado, Vimeo o .mp4); no se suben archivos de video.
- En modo local las fotos se comprimen (~1200 px) para caber en `localStorage`; en la nube se suben originales al bucket.
