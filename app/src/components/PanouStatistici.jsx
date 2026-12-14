import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

// Lab 5: cifrele nu se mai calculeaza in interfata, ci in SQL, pe server
// (ruta /api/statistici, cu COUNT si SUM).
export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [cifre, setCifre] = useState(null)
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    // anulat: daca pragul se schimba inainte sa vina raspunsul, raspunsul vechi se ignora
    let anulat = false
    async function incarca() {
      setIncarcare(true)
      try {
        const date = await getStatistici(prag, tara.trim())
        if (!anulat) {
          setCifre(date)
          setEroare(null)
        }
      } catch (err) {
        if (!anulat) setEroare(err.message)
      } finally {
        if (!anulat) setIncarcare(false)
      }
    }
    incarca()
    return () => {
      anulat = true
    }
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>
      <div className="panou-filtre">
        <label>
          Cel puțin{' '}
          <input
            type="number"
            min="1"
            value={prag}
            onChange={(event) => setPrag(event.target.value)}
          />{' '}
          zile
        </label>
        <label>
          Țara{' '}
          <input
            className="panou-tara"
            placeholder="oricare"
            value={tara}
            onChange={(event) => setTara(event.target.value)}
          />
        </label>
      </div>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}
      {!eroare && incarcare && !cifre && <p className="stare">Se încarcă statisticile...</p>}

      {!eroare && cifre && cifre.destinatii === 0 && (
        <p className="gol">Nicio destinație cu cel puțin {prag} zile.</p>
      )}

      {!eroare && cifre && cifre.destinatii > 0 && (
        <ul>
          <li>Destinații: {cifre.destinatii}</li>
          <li>Total zile: {cifre.zile}</li>
          <li>Media: {cifre.medie.toFixed(1)} zile</li>
        </ul>
      )}
    </section>
  )
}
