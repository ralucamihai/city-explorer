import { pool } from './db.js'

// Ex. 4a: scrie in tabela jurnal cate un rand pentru fiecare cerere terminata.
export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()
  // Calea se retine ACUM: in interiorul unui router montat, req.path devine "/".
  const cale = req.originalUrl.slice(0, 255)

  // Statusul si durata se cunosc abia dupa ce raspunsul a plecat.
  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [req.method, cale, res.statusCode, Math.round(durata)],
      )
    } catch (err) {
      // Raspunsul a plecat deja: eroarea nu mai poate deveni raspuns, doar se afiseaza.
      console.error('Jurnal: nu am putut scrie rândul:', err.message)
    }
  })

  next()
}
