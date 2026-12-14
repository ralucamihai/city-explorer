# City Explorer

A small travel-guide website presenting tourist destinations: cities, countries, recommended stay length, and a trip-planning form.
Built for the Tehnologii Web course (FIIR, UPB, 2026-2027). It started as a static HTML/CSS page (Lab 1), became a Vite + React app (Labs 2-4), got its own backend with Express and MariaDB (Lab 5) and accounts with JWT (Lab 6).

**Author:** Mihai Raluca-Mihaela

## Data model

| Field   | Type    | Notes                                   |
| ------- | ------- | --------------------------------------- |
| id      | text    | unique, used to find, toggle and delete |
| oras    | text    | city name                               |
| tara    | text    | country                                 |
| zile    | number  | recommended number of days              |
| vizitat | boolean | visited or not, toggled immutably       |

Sample data used in Lab 2 (`app/src/data/destinatii.js`):

1. Lisabona, Portugalia, 4 days, not visited
2. Cluj-Napoca, România, 2 days, visited
3. Porto, Portugalia, 3 days, not visited
4. Brașov, România, 2 days, visited
5. Kyoto, Japonia, 6 days, not visited
6. Tokyo, Japonia, 5 days, not visited

## Project structure

```
city-explorer/
├── index.html, css/       Lab 1: static page
├── ai-log/                AI usage log, one file per lab
└── app/                   Vite + React interface (Labs 2-6)
    ├── db.json            json-server data (Lab 4)
    ├── genereaza.js       2000 destinations for Lab 4, ex. 5
    ├── src/
    │   ├── App.jsx                session, state, layout
    │   ├── sesiune.js             session in localStorage (Lab 6)
    │   ├── api/                   destinatii.js, statistici.js, auth.js, orase.js
    │   ├── components/            card, list, form, search, summary, statistics,
    │   │                          login screen, account bar
    │   ├── data/, utils/
    └── server/            Express backend (Labs 5-6), own package.json
        ├── docker-compose.yml     MariaDB 11 in container mariadb-tw
        ├── schema.sql             tables orase, destinatii, jurnal, utilizatori
        ├── sql/                   SQL files run from the MariaDB client
        ├── index.js               routes and middleware
        ├── db.js, jurnal.js, autentificare.js
        ├── rute/                  statistici.js, jurnal.js, auth.js
        └── tipuri.js, genereaza.js, spargere.js   lab-sheet scripts
```

## Pages

The page has three sections, linked from the header menu:

- **Destinații**: five destination cards (Paris, Roma, Kyoto, New York, Barcelona), one of them highlighted with the `featured` class
- **Planifică**: a form with name, destination, number of days and a submit button
- **Recomandări**: a list of three travel tips

The static version (`index.html`) and the React version (`app/`) show the same content and use the same theme.

## How to run

**Static page (Lab 1):** open `index.html` with Live Server in VS Code.

**Full app (Labs 5-6)** needs Docker Desktop and Node.js. Three terminals in VS Code:

```bash
# 1. database (once; it restarts by itself afterwards)
cd app/server
npm install
copy .env.example .env      # Git Bash: cp .env.example .env
docker compose up -d

# 2. API on http://localhost:3000
cd app/server
npm run dev

# 3. interface on http://localhost:5173
cd app
npm install
npm run dev
```

SQL without DataGrip: `npm run db` (in `app/server`) opens the MariaDB client inside the container. Queries are typed there; the files from `server/sql/` run with `source /sql/<file>.sql`.

**Lab 4 only (json-server):** `npx json-server db.json --port 3001` in `app/`.

## Lab 1: static page

Semantic HTML (`header`, `nav`, `main`, `section`, `article`, `footer`) with a labelled form, styled from a single file, `css/style.css`. The header uses Flexbox, the destination cards use Grid with `repeat(auto-fit, minmax(240px, 1fr))` so the number of columns adapts to the screen, and the `featured` card has its own look. Cards have a hover effect, and links, buttons and form fields have visible focus states.

## Lab 2: Vite and modern JavaScript

The code is split by responsibility, and `main.jsx` only imports and prints. Results appear in the browser console, each message starting with `L2`.

**Exercise 1: processing the list** (`utils/destinatii.js`)

| Function | What it returns | Built with |
| --- | --- | --- |
| `getOrase(list)` | the city names | `map` |
| `getNevizitate(list)` | destinations not yet visited | `filter` |
| `totalZile(list)` | the total number of days | `reduce`, start value 0 |
| `formatDestinatie(d)` | one text line, e.g. `[x] Cluj-Napoca, România (2 zile)` | destructuring, template literal, ternary |
| `numarPeTara(list)` | how many destinations per country | `reduce`, computed key, `??` |
| `sortDupaZile(list)` | the list sorted by days, descending | `sort` on a copy `[...list]` |

**Exercise 2: changing the list without breaking it**

`marcheazaVizitat`, `adaugaDestinatie` and `stergeDestinatie` always return a new list and never change the one they receive. `main.jsx` proves it: the original list keeps its values, and an untouched element is the same object in both lists (`destinatii[1] === dupaMarcare[1]`).

**Exercise 3: data from an API** (`api/orase.js`)

`fetchUsers` and `fetchUserById` call the public JSONPlaceholder API, check `response.ok` and throw `Error('HTTP <status>')` on failure. `loadOrase` in `main.jsx` wraps the calls in `try / catch`, reads each city from `user.address.city`, counts the names longer than 10 characters and loads user 1 separately.

## Lab 3: React components

`DestinatieCard`, `ListaDestinatii`, `Rezumat` and `FormularDestinatie`, each in its own file. The list is kept in state in `App.jsx`; the card only calls `onToggle` received through props. Cards are laid out with Grid and a visited card gets the `vizitat` class.

## Lab 4: data from a server and validated forms

The data comes from json-server (`db.json`, port 3001) through `src/api/destinatii.js`. `App.jsx` has the three request states (loading, error, data), the form keeps its values in one object and validates them before sending, the search filters only the displayed list, and two different empty-list messages are shown. `PanouStatistici` was the debugging exercise (seven fixes). Exercise 5 added pagination with `_page` / `_per_page` over 2000 generated destinations.

## Lab 5: Express and MariaDB

The backend in `app/server` replaces json-server. MariaDB runs in Docker; the API uses a `mysql2` pool and only queries with `?` parameters. Routes: `GET/POST /api/destinatii`, `PATCH /api/destinatii/:id` (404 when `affectedRows` is 0), `GET /api/destinatii/caut?oras=`, `GET /api/statistici` (COUNT and SUM in SQL), `GET /api/jurnal/raport`. Every request is written into the `jurnal` table by a middleware placed before `cors()`, so the `OPTIONS` preflights are logged too. `id` and `vizitat` are converted on the server, so the interface did not change except for `API_URL`.

## Lab 6: accounts, passwords and protected routes

Passwords are stored as bcrypt hashes (cost 10), login returns a JWT valid for 2 hours, and `cereToken` checks the signature on `POST`, `PATCH` and `DELETE`; reading stays public. The interface opens with a login screen (existing account, new account, visitor). The visitor sees the list, search and statistics without the form and the buttons. Refused writes show a message without breaking the page.

| Route | Who can call it |
| --- | --- |
| `GET /api/destinatii`, `/caut`, `/api/statistici` | anyone |
| `POST /api/auth/inregistrare`, `/autentificare` | anyone |
| `POST`, `PATCH`, `DELETE /api/destinatii` | only with `Authorization: Bearer <token>` |

## AI usage

| Tool   | Used for |
| ------ | -------- |
| Gemini | Lab 2: Vite project structure, processing functions, immutable updates, fetch with async/await and try/catch |
| Claude | Lab 2: checking the project against the guides, README and AI log |
| Claude | Labs 1, 3, 4: checking against the guides; Lab 4 fixes (effect dependencies, port, statistics panel, `genereaza.js`, pagination) |
| Claude | Labs 5 and 6: backend, authentication and interface code, commands for the lab sheets |

Details per lab: see the `ai-log/` folder.

## Status

- [x] Lab 1: static page, CSS, Git and GitHub
- [x] Lab 2: Vite project, modules, list processing, API requests
- [x] Lab 3: React components, props, state
- [x] Lab 4: fetch, validation, search, debugging, pagination
- [x] Lab 5: Express + MariaDB backend, request log, index
- [x] Lab 6: bcrypt, JWT, protected routes, login screen

## Checklist - Lab 1

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| L1-R1 | header with site name and nav with 3 internal links | [index.html L10-L17](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L10-L17) | open the page |
| L1-R2 | 5 destinations as `article` (city, country, description, duration) | [index.html L20-L54](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L20-L54) | open the page |
| L1-R3 | form with name, destination (`select`), days and button, labels linked by `for` | [index.html L56-L77](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L56-L77) | click a label, the field activates |
| L1-R4 | list with at least 3 travel tips | [index.html L79-L86](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L79-L86) | read |
| L1-R5 | footer with author and year | [index.html L89-L91](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L89-L91) | bottom of the page |
| L1-R6 | header with Flexbox, name on the left, menu on the right | [style.css L91-L97](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L91-L97), [L174-L178](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L174-L178) | open the page |
| L1-R7 | form fields stacked, labels above, fields full width | [style.css L376-L385](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L376-L385), [L399-L403](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L399-L403) | look at the form |
| L1-R8 | cards with Grid, padding, border, radius, gap | [style.css L263-L267](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L263-L267), [.card L269-L281](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L269-L281) | look at the cards |
| L1-R9 | one `featured` card with a different look | [index.html L29](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/index.html#L29), [style.css L323-L346](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L323-L346) | the Roma card stands out |
| L1-R10 | `:hover` on cards and `:focus` on fields | [.card:hover L306](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L306), [input:focus L416-L419](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L416-L419) | mouse over a card, Tab on the form |
| L1-R11 | columns adapt to the screen width | [style.css L265](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L265), [@media L478-L483](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/css/style.css#L478-L483) | resize the window |
| L1-R12 | repository with README and at least 4 separate commits | [commit 1578cac](https://github.com/ralucamihai/city-explorer/commit/1578cac4f7980aba64082edf15f387cab1bf09ed), [951ebb7](https://github.com/ralucamihai/city-explorer/commit/951ebb7e672a70281c3aea24d71e3a1a24ab6a4a), [04d9b3b](https://github.com/ralucamihai/city-explorer/commit/04d9b3b870881fe14b1ca75f6b02a2f73944341b) | [commit history](https://github.com/ralucamihai/city-explorer/commits/main) |

## Checklist - Lab 2

| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| L2-R1 | Vite + React (JavaScript) project in `app/`, `npm run dev` and `npm run lint` work | [app/package.json](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/package.json), [.oxlintrc.json](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/.oxlintrc.json) | `npm install`, `npm run dev` |
| L2-R2 | data list copied exactly, in its own file | [data/destinatii.js L1-L8](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/data/destinatii.js#L1-L8) | compare with the guide |
| L2-R3 | six processing functions, each exported, none changes the list | [utils/destinatii.js L1-L13](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/utils/destinatii.js#L1-L13) | read |
| L2-R4 | three functions that return a new list | [utils/destinatii.js L15-L20](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/utils/destinatii.js#L15-L20) | read |
| L2-R5 | Exercise 1 results in the console | [main.jsx L23-L29](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/main.jsx#L23-L29) | F12, Console |
| L2-R6 | Exercise 2 proves the original list is unchanged | [main.jsx L31-L41](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/main.jsx#L31-L41) | F12, Console |
| L2-R7 | two async functions that check `response.ok` | [api/orase.js L3-L17](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/api/orase.js#L3-L17) | read |
| L2-R8 | `loadOrase` with `try / catch`, called at the end | [main.jsx L44-L58](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/main.jsx#L44-L58) | F12, Console |
| L2-R9 | code split into modules, every message starts with `L2` | [main.jsx L1-L21](https://github.com/ralucamihai/city-explorer/blob/b789354d279996a07418f835c145f20391b363a7/app/src/main.jsx#L1-L21) | read |
| L2-R10 | README Lab 2 section + AI log | [README.md](https://github.com/ralucamihai/city-explorer/blob/main/README.md), [ai-log/lab-02.md](https://github.com/ralucamihai/city-explorer/blob/main/ai-log/lab-02.md) | read |
| L2-R11 | commits for Lab 2 pushed | [6c0dc61](https://github.com/ralucamihai/city-explorer/commit/6c0dc61c1fd0b2d9c5cbf0af244167824038f4a2), [1d2f925](https://github.com/ralucamihai/city-explorer/commit/1d2f925a339af7fa140637b2d38355da14635c15), [00041ed](https://github.com/ralucamihai/city-explorer/commit/00041ed6172ae30dbd028b3be665c4eba049a013), [b789354](https://github.com/ralucamihai/city-explorer/commit/b789354d279996a07418f835c145f20391b363a7) | commit history |

## Checklist - Labs 3-6

| ID | Requirement | Where | How to check |
| --- | --- | --- | --- |
| L3-R1 | card, list, summary, form as separate components | `app/src/components/` | open the app |
| L3-R2 | list in state, toggle through `onToggle`, `key` on id | `app/src/App.jsx`, `ListaDestinatii.jsx` | click a card button |
| L4-R1 | data from json-server, three request states | `app/src/App.jsx`, `app/src/api/destinatii.js` | stop the server, reload |
| L4-R2 | form validation, `invalid` / `eroare-camp` classes | `FormularDestinatie.jsx` | submit an empty form |
| L4-R3 | search + two empty-list messages | `Cautare.jsx`, `App.jsx` | search `berlin` |
| L4-R4 | statistics panel with the seven fixes | `PanouStatistici.jsx` (Lab 4 commit), `App.css` | threshold 3: 4 / 18 / 4.5 |
| L5-R1 | `GET /api/destinatii` with `id` text and `vizitat` boolean | `app/server/index.js` | http://localhost:3000/api/destinatii |
| L5-R2 | `POST` validates on the server: 201 / 400 | `app/server/index.js` | curl with `"zile":"3"` |
| L5-R3 | `PATCH` answers 404 for a missing id | `app/server/index.js` | curl `PATCH /api/destinatii/999` |
| L5-R4 | request log + report with `?` parameter | `app/server/jurnal.js`, `rute/jurnal.js` | `/api/jurnal/raport?metoda=GET` |
| L5-R5 | search route + index | `index.js`, `server/sql/lab5-index.sql` | `EXPLAIN` before / after |
| L6-R1 | register stores a hash, login gives a token, same error for both failures | `app/server/rute/auth.js` | curl, `SELECT parola_hash` |
| L6-R2 | `cereToken` verifies the signature; only writes need a token | `app/server/autentificare.js`, `index.js` | DELETE without / with a fake / with a real token |
| L6-R3 | login screen, visitor role, session survives F5, refusal shown as text | `app/src/App.jsx`, `PaginaAutentificare.jsx`, `sesiune.js` | forge the role in the console, press Șterge |
