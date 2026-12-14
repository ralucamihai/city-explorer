import { useEffect, useState } from 'react'
import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  stergeDestinatie,
} from './api/destinatii.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import './App.css'

// Lab 6, ex. 3f: transforma refuzul serverului intr-un rand de text.
function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
  }
  return `Operația nu a reușit: ${error.message}`
}

export default function App() {
  // Forma cu functie: sesiunea se citeste din localStorage o singura data, la pornire.
  const [sesiune, setSesiune] = useState(citesteSesiune)
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  // eroare: doar pentru incarcarea listei (ascunde pagina)
  const [eroare, setEroare] = useState(null)
  // mesaj: pentru operatiile de scriere refuzate (pagina ramane)
  const [mesaj, setMesaj] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')

  useEffect(() => {
    async function incarca() {
      try {
        const date = await getDestinatii()
        setDestinatii(date)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false)
      }
    }
    incarca()
  }, [])

  function handleIntrare(token, email) {
    const noua = { rol: 'utilizator', email, token }
    scrieSesiune(noua)
    setSesiune(noua)
    setMesaj(null)
  }

  function handleVizitator() {
    const noua = { rol: 'vizitator' }
    scrieSesiune(noua)
    setSesiune(noua)
    setMesaj(null)
  }

  function handleIesire() {
    stergeSesiune()
    setSesiune(null)
    setMesaj(null)
  }

  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)
    if (!destinatie) return

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      setDestinatii((current) =>
        current.map((d) => (d.id === id ? salvata : d)),
      )
      setMesaj(null)
    } catch (err) {
      setMesaj(explica(err))
    }
  }

  async function handleAdd(nouaDestinatie) {
    setSeTrimite(true)
    try {
      const salvata = await postDestinatie(nouaDestinatie, sesiune.token)
      setDestinatii((current) => [...current, salvata])
      setMesaj(null)
      return true
    } catch (err) {
      setMesaj(explica(err))
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleSterge(id) {
    try {
      await stergeDestinatie(id, sesiune.token)
      // se scoate din lista abia dupa ce serverul a confirmat
      setDestinatii((current) => current.filter((d) => d.id !== id))
      setMesaj(null)
    } catch (err) {
      setMesaj(explica(err))
    }
  }

  // Intoarcerea devreme vine DUPA toate hook-urile (useState, useEffect).
  if (!sesiune) {
    return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
  }

  // Calculat la fiecare randare, nu o singura data.
  const autentificat = sesiune.rol === 'utilizator'

  const nevizitate = getNevizitate(destinatii)
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text),
  )

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />

      {incarcare && <p className="stare">Se încarcă destinațiile...</p>}
      {eroare && (
        <p className="stare eroare">Nu am putut încărca datele: {eroare}</p>
      )}

      {!incarcare && !eroare && (
        <>
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />

          {autentificat ? (
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          ) : (
            <p className="doar-citire">
              Formularul de adăugare apare după intrarea în cont.
            </p>
          )}

          {mesaj && <p className="stare eroare">{mesaj}</p>}

          <Cautare valoare={cautare} onChange={setCautare} />
          <PanouStatistici />

          {destinatii.length === 0 ? (
            <p className="gol">
              Nu există nicio destinație.
              {autentificat ? ' Adaugă prima din formular.' : ''}
            </p>
          ) : afisate.length === 0 ? (
            <p className="gol">Niciun rezultat pentru «{cautare}».</p>
          ) : (
            <ListaDestinatii
              destinatii={afisate}
              onToggle={handleToggle}
              onSterge={handleSterge}
              autentificat={autentificat}
            />
          )}
        </>
      )}
    </main>
  )
}
