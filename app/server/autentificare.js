import jwt from 'jsonwebtoken'

// Lab 6, ex. 2a: se trece ca argument DOAR pe rutele care cer cont.
export function cereToken(req, res, next) {
  const antet = req.headers.authorization ?? ''

  if (!antet.startsWith('Bearer ')) {
    return res.status(401).json({ eroare: 'Lipsește tokenul.' })
  }

  try {
    // verify nu intoarce false: arunca la semnatura gresita, token stricat sau expirat
    req.utilizator = jwt.verify(antet.slice(7), process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
  }

  next()
}
