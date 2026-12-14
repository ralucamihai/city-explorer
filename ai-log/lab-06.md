# Lab 6: AI log

## Tools
- Claude

## Conversations
- Conversație privată Claude (verificarea laboratoarelor 1-6, Lab 5 și Lab 6, AI logs) LINK_CONVERSATIE_CLAUDE

## Key requests
### 1. Accounts and token
- Asked: to write the account routes, the token middleware and the login screen from Lab 6.
- Got: `rute/auth.js` (`POST /inregistrare` with bcrypt cost 10 and `409` on `ER_DUP_ENTRY`, `POST /autentificare` with a JWT valid for 2 hours), `autentificare.js` with `cereToken` (`jwt.verify` inside `try`, two different `401` messages), `DELETE /api/destinatii/:id` with `204` / `404`, and `cereToken` on `POST`, `PATCH` and `DELETE` only.
- Changed or rejected: on login, when the email does not exist, `bcrypt.compare` still runs against a fixed fake hash, so the server answers in about the same time for a missing email and for a wrong password, not only with the same message (section 6 of the guide).

### 2. Interface and roles
- Asked: to connect the login screen, the session and the roles in `App.jsx`.
- Got: `src/api/auth.js`, `src/sesiune.js`, the annex components, the token sent in `postDestinatie`, `patchVizitat` and `stergeDestinatie`, the early return placed after all hooks, and a separate `mesaj` state for refused writes.
- Changed or rejected: the add form keeps its values when the server refuses the request, so the user does not lose what was typed.

### 3. Lab sheet 6
- Asked: what to run and what to look for in each row of the lab sheet.
- Got: commands for each row (curl in PowerShell form, the MariaDB client instead of DataGrip, `spargere.js`), filled in from the values and screenshots I sent.
- Changed or rejected: the values in the sheet are the ones measured on my computer, not the ones printed in the guide; where they differ, the sheet explains why.

## What I learned / what did not work
The password never reaches the database: the column has a 60-character bcrypt hash, and two accounts with the same password have different hashes because of the salt. The token's first two parts can be read by anyone; only the signature needs the key. The role stored in `localStorage` can be changed from the console, so the interface only hides buttons, and the real protection is `cereToken` on the server, which answers `401` to the forged session.
