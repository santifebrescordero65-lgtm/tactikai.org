# tactikai.org

TACTIK AI public site: landing page and the **Nota de Avance** generator.

- `/` landing page
- `/generador` brief generator: product + origin + target market + unit economics + channels → an 8-section business intelligence brief (summary, economics, scope, channels, price reading, risks, validations, key message). Export as Markdown or print to PDF.

Stack: React 18, TypeScript, Vite, Tailwind, React Router.

```sh
npm install
npm run dev     # http://localhost:8080
npm run build   # outputs dist/ (includes .well-known/)
```

The brief logic lives in `src/lib/brief.ts` (pure functions, no network calls). The page renders it in `src/components/BriefDocument.tsx`.

Hosting must serve `dist/` with a single-page-app fallback to `index.html` (`public/_redirects` covers Netlify/Lovable-style hosts).
