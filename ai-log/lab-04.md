# Lab 4: AI log

## Tools
- Claude

## Conversations
- Conversație privată Claude (verificarea laboratoarelor 1-6, Lab 5 și Lab 6, AI logs) LINK_CONVERSATIE_CLAUDE

## Key requests
### 1. Checking the project after Lab 4
- Asked: to check the Lab 4 code (fetch, validation, search, the debugging exercise, pagination) against the guide.
- Got: five problems in the committed code:
  - `useEffect(..., {})` in `App.jsx`: an object as the dependency list is a new object at every render, so the effect ran after every render and kept sending requests. Fixed to `[]` (and later `[pagina]` for pagination).
  - `API_URL` was left on port `3002`, the port of the 2000-destination server from exercise 5. Put back to `3001`.
  - `PanouStatistici.jsx` (exercise 4) was still the version with the seven mistakes and was not mounted in `App.jsx`.
  - `genereaza.js` (exercise 5a) was an empty file.
  - `db.json` had most destinations left as visited from testing.
- Changed or rejected: I fixed all five. For the panel, the seven fixes are: total days computed from the filtered list, not the whole list; `filtrate.length === 0 &&` instead of `filtrate.length &&`; `>=` instead of `>` for "at least"; `onChange={(e) => setPrag(e.target.value)}` instead of `onChange={setPrag}`; `setIncarcare(false)` moved into `finally`; `border-radius: 10px` instead of `10`; the duplicate `.panou h2 { margin: 0 }` rule removed.

### 2. Pagination (exercise 5c)
- Asked: the pagination from exercise 5c was missing from the code.
- Got: `getDestinatii(pagina)` with `?_page=N&_per_page=20`, the states `pagina` and `totalPagini`, the effect depending on `[pagina]`, and the Back / Next buttons with "pagina N din M".
- Changed or rejected: in Lab 5 the app goes back to the non-paginated version, because the Express route returns a plain array, as the Lab 5 guide asks.

## What I learned / what did not work
The dependency list of `useEffect` must be an array: `{}` does not throw any error, it just makes the effect run forever, which only shows up in the Network tab. The panel bugs did not show any error in the console either; they were only visible by checking the numbers against `db.json` (4 destinations, 18 days, average 4.5 for the threshold 3).
