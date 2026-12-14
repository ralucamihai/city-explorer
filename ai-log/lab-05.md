# Lab 5: AI log

## Tools
- Claude

## Conversations
- Conversație privată Claude (verificarea laboratoarelor 1-6, Lab 5 și Lab 6, AI logs) LINK_CONVERSATIE_CLAUDE

## Key requests
### 1. Backend with Express and MariaDB
- Asked: to write the Lab 5 backend in `app/server`, with MariaDB in Docker, and to do everything from VS Code and Docker, without DataGrip.
- Got: `docker-compose.yml`, `schema.sql`, `db.js` (pool from `.env`), `index.js` with `GET`, `POST`, `PATCH /api/destinatii`, the echo route, `GET /api/destinatii/caut`, `jurnal.js`, `rute/statistici.js`, `rute/jurnal.js`, `tipuri.js` and `genereaza.js`. Instead of DataGrip, the MariaDB client inside the container: `npm run db` opens the `MariaDB [city_explorer]>` prompt in the VS Code terminal, and the SQL files in `server/sql/` are run with `source /sql/<file>.sql`.
- Changed or rejected: the server answers with `id` as text and `vizitat` as `true`/`false`, so the React interface from Lab 4 works unchanged. The interface was changed in one line (`API_URL`) plus the statistics panel, which now asks the server for its numbers.

### 2. Validation, status codes and the log
- Asked: how the server should validate a new destination and how the request log should work.
- Got: `400` for invalid data (including `"zile":"3"` as text), `201` with the full object on insert, `404` when `affectedRows` is 0 on `PATCH`. The log writes one row per request in `res.on('finish')`, with the path saved from `req.originalUrl` before `next()`, and the `INSERT` inside `try/catch`.
- Changed or rejected: `app.use(jurnal)` is placed before `app.use(cors())`, because `cors()` answers the `OPTIONS` preflight itself and never calls `next()`, so a log placed after it never sees those requests (exercise 4d). The report has a `FILTRU_LIPIT` switch, `false` by default, used only for the measurement with the pasted query in the lab sheet.

### 3. Lab sheet 5
- Asked: what to run and what to look for in each row of the lab sheet.
- Got: step-by-step commands for each row; I ran them on my computer and sent the values and screenshots; the sheet was filled in from them.
- Changed or rejected: the predictions in the sheet were written from what I expected before running each step.

## What I learned / what did not work
Everything that comes from the URL (`req.params`, `req.query`) is text, and `SUM` / `AVG` come back from MariaDB as strings, so the server converts them once, before sending. A value pasted into the SQL text changes the query itself (`GET' OR '1'='1` returns rows that should not pass the filter, `O'Brien` breaks the syntax); with `?` the value is sent separately and can never become SQL. CORS is a browser rule: `curl` gets the data, the page does not. An index changes `type ALL` with ~200 000 rows into `type ref` with 1 row, but it does not help a route that returns the whole table.
