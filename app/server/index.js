import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'
import auth from './rute/auth.js'
import { cereToken } from './autentificare.js'

const app = express()
const PORT = Number(process.env.PORT ?? 3000)

// MariaDB intoarce id ca numar si BOOLEAN ca 0/1; interfata asteapta sir si true/false.
const pentruClient = (d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })

// ----- Middleware, in ordinea in care trece cererea prin ele -----

// Fisa 5, pregatirea: tipareste in terminal tot ce cere pagina.
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// Ex. 4d: jurnalul sta INAINTEA lui cors(). cors() raspunde singur (204) la cererile
// OPTIONS de verificare prealabila si nu mai apeleaza next(), deci un jurnal pus dupa el
// nu le-ar vedea niciodata.
app.use(jurnal)
app.use(cors())
app.use(express.json())

// ----- Rute -----

// Ex. 1c: ruta de ecou, folosita la punctul 1 al fisei. Intoarce ce a primit.
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

// Ex. 1b: toate destinatiile.
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )
  res.json(randuri.map(pentruClient))
})

// Ex. 5a: cautare exacta dupa oras, cu parametru.
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )
  res.json(randuri.map(pentruClient))
})

// Ex. 2: adaugare, cu validare pe server. Lab 6: cere token.
app.post('/api/destinatii', cereToken, async (req, res) => {
  const { oras, tara, zile } = req.body ?? {}

  const textValid = (v) => typeof v === 'string' && v.trim() !== ''
  if (!textValid(oras) || !textValid(tara) || !Number.isInteger(zile) || zile < 1 || zile > 30) {
    // return: fara el executia ar continua si ruta ar raspunde de doua ori
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Ex. 3a: schimba doar campul vizitat. Lab 6: cere token.
app.patch('/api/destinatii/:id', cereToken, async (req, res) => {
  const { vizitat } = req.body ?? {}
  if (typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Câmpul vizitat trebuie să fie true sau false.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, req.params.id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [req.params.id],
  )
  res.json(pentruClient(randuri[0]))
})

// Lab 6, ex. 2c: stergere, protejata. 204 fara corp, 404 daca nu exista.
app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
  const [rezultat] = await pool.query('DELETE FROM destinatii WHERE id = ?', [req.params.id])
  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }
  res.status(204).end()
})

// Ex. 3c si 4b: rutele din fisiere separate. Toate montate DUPA express.json().
app.use('/api/statistici', statistici)
app.use('/api/jurnal', raportJurnal)
// Lab 6, ex. 1a: conturile si tokenul.
app.use('/api/auth', auth)

// Orice eroare neprinsa dintr-o ruta ajunge aici (Express 5 prinde si promisiunile respinse).
app.use((err, req, res, next) => {
  console.error('Eroare:', err.message)
  if (res.headersSent) return next(err)
  res.status(500).json({ eroare: 'Eroare internă a serverului.' })
})

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})
