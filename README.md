# MAGIC MASTER — AGEN SUPERVISOR AI

Bundle React + Vite siap di-upload ke GitHub.

## Struktur
- `public/` — asset statis
- `public/assets/` — tempat logo/gambar tambahan
- `src/App.tsx` — aplikasi existing
- `src/main.jsx` — entry point
- `vite.config.js` — konfigurasi Vite
- `.github/workflows/deploy.yml` — GitHub Pages

## Lokal
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## GitHub Pages
Push ke branch `main`. Workflow GitHub Actions akan melakukan build dan deploy.
