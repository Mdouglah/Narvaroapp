import { useRef, useState } from 'react'
import { getStegColor, getStegLabel } from '../data.js'
import { Badge, Avatar, BeslutInfo, Card } from './UI.jsx'
import styles from './RektorView.module.css'

export default function RektorView({ students, beslutaSteg3 }) {
  const [besked, setBesked] = useState('')
  const beskedRef = useRef(null)

  function besluta(student, value) {
    beslutaSteg3(student.id, value)
    setBesked(value
      ? `${student.name} visas nu på steg 3. Beslutet syns bara här och försvinner när sidan stängs eller laddas om. Dokumentera det i Prorenata och meddela mentor och elevhälsan.`
      : `Beslutet om steg 3 är ångrat för ${student.name}. Har du redan dokumenterat eller meddelat beslutet? Rätta det där också.`)
    // Knappen man tryckte på försvinner – flytta markeringen till beskedet
    setTimeout(() => beskedRef.current?.focus(), 0)
  }

  const steg1 = students.filter(s => s.steg === 1)
  const steg2 = students.filter(s => s.steg === 2)
  const steg3 = students.filter(s => s.steg === 3)

  const avgAbsence = students.length
    ? Math.round(students.reduce((sum, s) => sum + s.totalProcent, 0) / students.length)
    : 0

  const klasserMap = {}
  students.forEach(s => {
    if (!klasserMap[s.klass]) klasserMap[s.klass] = []
    klasserMap[s.klass].push(s)
  })

  return (
    <div>
      <div className={styles.metricGrid}>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: 'var(--accent)' }}>{steg1.length}</div>
          <div className={styles.metricLabel}>Normal närvaro</div>
          <div className={styles.metricSub}>Trappsteg 1</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: 'var(--warn)' }}>{steg2.length}</div>
          <div className={styles.metricLabel}>Hög frånvaro</div>
          <div className={styles.metricSub}>Trappsteg 2</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.metricVal} style={{ color: 'var(--danger)' }}>{steg3.length}</div>
          <div className={styles.metricLabel}>Problematisk</div>
          <div className={styles.metricSub}>Trappsteg 3</div>
        </div>
        <div className={styles.metric}>
          <div className={styles.metricVal}>{students.length}</div>
          <div className={styles.metricLabel}>Totalt antal elever</div>
          <div className={styles.metricSub}>Genomsnitt {avgAbsence}% frånvaro</div>
        </div>
      </div>

      <p ref={beskedRef} tabIndex={-1} role="status" className={besked ? styles.besked : styles.beskedTomt}>{besked}</p>

      {steg2.length > 0 && (
        <Card className={styles.beslutCard}>
          <h2 className={styles.beslutTitle}>Beslut om steg 3</h2>
          <p className={styles.beslutText}>
            De här eleverna har hög frånvaro (steg 2). Rektor beslutar om en fördjupad utredning ska starta. Då tar elevhälsan över ärendet.
          </p>
          {steg2.map(s => (
            <div key={s.id} className={styles.beslutRow}>
              <Avatar name={s.name} color="warn" size="sm" />
              <div className={styles.beslutInfo}>
                <div className={styles.beslutName}>{s.name} · {s.klass}</div>
                <div className={styles.beslutStats}>{s.totalProcent}% total frånvaro · mentors checklista: {Object.values(s.steg2Checks).filter(Boolean).length} av 5 klara</div>
              </div>
              <button type="button" className={styles.beslutBtn} onClick={() => besluta(s, true)} aria-label={`Besluta om steg 3 för ${s.name}`}>
                Besluta om steg 3
              </button>
            </div>
          ))}
          <BeslutInfo roll="rektor" beslutat />
        </Card>
      )}

      {steg3.length > 0 && (
        <Card className={styles.alertCard}>
          <div className={styles.alertTitle}>Elever med problematisk frånvaro – kräver åtgärd</div>
          {steg3.map(s => (
            <div key={s.id} className={styles.alertRow}>
              <Avatar name={s.name} color="danger" size="sm" />
              <span className={styles.alertName}>{s.name}</span>
              <span className={styles.alertKlass}>{s.klass}</span>
              <span className={styles.alertStats}>{s.totalProcent}% total frånvaro</span>
              <Badge color="danger">Steg 3</Badge>
              <button type="button" className={styles.angraBtn} onClick={() => besluta(s, false)} aria-label={`Ångra beslutet om steg 3 för ${s.name}`}>
                Ångra beslutet
              </button>
            </div>
          ))}
        </Card>
      )}

      {Object.entries(klasserMap).sort().map(([klass, elever]) => (
        <Card key={klass} className={styles.klassCard}>
          <div className={styles.klassHeader}>
            <span className={styles.klassTitle}>{klass}</span>
            <span className={styles.klassCount}>{elever.length} elever</span>
          </div>
          {elever.map(s => (
            <div key={s.id} className={styles.elevRow}>
              <Avatar name={s.name} color={getStegColor(s.steg)} size="sm" />
              <span className={styles.elevName}>{s.name}</span>
              <span className={styles.elevStats}>{s.dagarIFoljd}d · {s.separataTillfallen}t · {s.totalProcent}%</span>
              <Badge color={getStegColor(s.steg)} size="sm">{getStegLabel(s.steg)}</Badge>
            </div>
          ))}
        </Card>
      ))}
    </div>
  )
}
