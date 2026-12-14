# Lab 3: AI log

## Tools
- Claude

## Conversations
- Conversație privată Claude (verificarea laboratoarelor 1-6, Lab 5 și Lab 6, AI logs) LINK_CONVERSATIE_CLAUDE

## Key requests
### 1. Checking the components against the guide
- Asked: to check the Lab 3 components (`DestinatieCard`, `ListaDestinatii`, `Rezumat`, `FormularDestinatie`) and `App.jsx` against the exercises.
- Got: the class names are the ones the guide asks for (`card`, `vizitat`, `lista`, `rezumat`, `formular`, `info`), `key` is the destination id, the state is changed only through `setDestinatii` with a new list, and the card only calls `onToggle` received through props.
- Changed or rejected: nothing in the Lab 3 code had to change. The optional delete button from Lab 3 was not done then; deleting a destination was added later, in Lab 6, through the server (`DELETE /api/destinatii/:id`).

## What I learned / what did not work
Data goes down through props and events go up through functions received as props: the card never changes the list itself, it only tells `App` what happened. `onClick={() => onToggle(id)}` passes a function; `onClick={onToggle(id)}` would call it during rendering.
