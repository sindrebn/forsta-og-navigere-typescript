# Todo API – TypeScript

Forutsetninger: Node.js 22 eller nyere og npm. Avhengigheter er låst i `package-lock.json`.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm start
```

`npm run dev` starter direkte fra TypeScript. Serveren lytter på
`http://localhost:3000`; `PORT` kan overstyre porten. Tester oppretter sin egen app
og krever ingen kjørende server.

API-et bruker JSON. `POST /projects` tar `name` og valgfri `description`.
`POST /tasks` tar `title`, `projectId` og valgfrie `description`, `assigneeEmail`, `dueDate`
(ISO-dato, `YYYY-MM-DD`). ID-er er UUID-er. Opprettelse gir 201.

API-et støtter opprettelse og listing av prosjekter, samt opprettelse, henting,
listing, oppdatering og fullføring av oppgaver.

Data lagres i minnet og forsvinner ved omstart; appen starter tom.
