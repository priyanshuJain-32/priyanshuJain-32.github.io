# Portfolio

Personal site: Vite + TypeScript, no framework. Content lives in `index.html`; styles in `src/style.css`; small interactions (reveal, count-up, lazy video) in `src/main.ts`.

    npm install
    npm run dev       # local preview
    npm run build     # output in dist/

Video previews in `public/media/` are cut from `../videos/fde-reels-remotion/out/` with ffmpeg (432x768, 8 s, no audio).

Deploy: push to `main` on GitHub; `.github/workflows/deploy.yml` publishes `dist/` to GitHub Pages (enable Pages → Source: GitHub Actions). For a custom domain add `public/CNAME` and the DNS records.
