import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

// Fisa 5, punctul 4: pune true DOAR pentru masuratoarea cu interogarea lipita,
// apoi inapoi pe false. Varianta lipita este vulnerabila la SQL injection.
const FILTRU_LIPIT = true

// Ex. 4b: cele mai cerute adrese, cu durata medie. Filtru optional ?metoda=GET
router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  let sql = `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
             FROM jurnal`
  const valori = []

  if (metoda !== '') {
    if (FILTRU_LIPIT) {
      // GRESIT, intentionat: valoarea devine parte din textul comenzii
      sql += ` WHERE metoda = '${metoda}'`
      console.log('SQL trimis:', sql.replace(/\s+/g, ' '))
    } else {
      // CORECT: valoarea pleaca separat, ca parametru
      sql += ' WHERE metoda = ?'
      valori.push(metoda)
    }
  }

  sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

  const [randuri] = await pool.query(sql, valori)
  // COUNT si AVG pot sosi ca sir (AVG mereu): se convertesc inainte de trimitere.
  res.json(
    randuri.map((r) => ({
      metoda: r.metoda,
      cale: r.cale,
      cereri: Number(r.cereri),
      medie_ms: Number(r.medie_ms),
    })),
  )
})

export default router
