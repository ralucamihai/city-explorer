import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

// Costul bcrypt: 2^10 treceri. Fisa 6, punctul 2, randul 3 il schimba temporar pe 12.
const COST = 10

// Un hash calculat o singura data, folosit cand emailul nu exista: compare ruleaza
// oricum, deci raspunsul nu vine mai repede pentru un email inexistent.
const HASH_FALS = bcrypt.hashSync('parola-care-nu-exista', COST)

// Ex. 1b: creeaza contul. Raspunde 201 { id, email }, fara hash si fara parola.
router.post('/inregistrare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ eroare: 'Emailul lipsește sau nu conține @.' })
  }
  if (typeof parola !== 'string' || parola.length < 8) {
    return res.status(400).json({ eroare: 'Parola are cel puțin 8 caractere.' })
  }

  const emailCurat = email.trim().toLowerCase()
  const hash = await bcrypt.hash(parola, COST)

  try {
    const [rezultat] = await pool.query(
      'INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)',
      [emailCurat, hash],
    )
    res.status(201).json({ id: String(rezultat.insertId), email: emailCurat })
  } catch (error) {
    // UNIQUE pe email: al doilea cont cu aceeasi adresa ajunge aici
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ eroare: 'Există deja un cont cu acest email.' })
    }
    throw error // orice alta eroare devine 500
  }
})

// Ex. 1c: verifica parola si emite tokenul.
router.post('/autentificare', async (req, res) => {
  const { email, parola } = req.body ?? {}
  const emailCurat = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const parolaText = typeof parola === 'string' ? parola : ''

  const [randuri] = await pool.query(
    'SELECT id, email, parola_hash FROM utilizatori WHERE email = ?',
    [emailCurat],
  )
  const utilizator = randuri[0]

  const corecta = await bcrypt.compare(parolaText, utilizator?.parola_hash ?? HASH_FALS)

  // Acelasi raspuns, caracter cu caracter, pentru email inexistent si parola gresita.
  if (!utilizator || !corecta) {
    return res.status(401).json({ eroare: 'Email sau parolă greșite.' })
  }

  const token = jwt.sign(
    { sub: String(utilizator.id), email: utilizator.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' },
  )
  res.json({ token, email: utilizator.email })
})

export default router
