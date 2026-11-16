# Todo API – TypeScript

Forutsetninger: Node.js 22 eller nyere og npm. Avhengigheter er låst i `package-lock.json`.

```sh
npm ci
npm run typecheck
npm run build
npm start
```

`npm run dev` starter direkte fra TypeScript. Serveren lytter på
`http://localhost:3000`; `PORT` kan overstyre porten.

API-et bruker JSON. `POST /projects` tar `name` og valgfri `description`.
`GET /projects` lister prosjekter. ID-er er UUID-er.

Data lagres i minnet og forsvinner ved omstart; appen starter tom.
