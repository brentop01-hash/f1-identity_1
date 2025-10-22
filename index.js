import Head from 'next/head'
import { useState } from 'react'
import styles from '../styles/Home.module.css'

export default function Home() {
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function pickDriver(e) {
    e?.preventDefault()
    setError('')
    if(!name || !dob) { setError('Введите имя и дату рождения'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/pick', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ name, dob })
      })
      const data = await res.json()
      if(!res.ok) throw new Error(data?.error || 'Ошибка')
      setResult(data)
    } catch(err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>F1 Driver Picker</title>
        <meta name="description" content="Выбор гонщика F1 по имени и дате рождения" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;700&display=swap" rel="stylesheet" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>F1 Driver Picker</h1>
        <p className={styles.subtitle}>Введи имя и дату рождения — сервис случайным образом (детерминировано) выберет гонщика.</p>

        <form onSubmit={pickDriver} className={styles.form}>
          <label>Имя
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Иван Иванов" />
          </label>
          <label>Дата рождения
            <input type="date" value={dob} onChange={e=>setDob(e.target.value)} />
          </label>
          <div className={styles.actions}>
            <button type="submit" className='btn' disabled={loading}>{loading ? 'Выбор...' : 'Выбрать гонщика'}</button>
            <button type="button" onClick={() => { setName(''); setDob(''); setResult(null); setError('') }}>Сброс</button>
          </div>
        </form>

        {error && <p className={styles.error}>{error}</p>}

        {result && (
          <div className={styles.card}>
            <h2>{result.name}</h2>
            <p><strong>Национальность:</strong> {result.nationality || '—'}</p>
            <p><strong>Первые сезоны:</strong> {result.url ? <a href={result.url} target='_blank' rel='noreferrer'>страница</a> : '—'}</p>
            <p className={styles.note}>Алгоритм выбора неизвестен (детерминированный хеш). Если нужна другая логика — напишите.</p>
          </div>
        )}

        <footer className={styles.footer}>
          <small>Дизайн: чёрно-красная гамма в стиле F1. Источник базы: Ergast Developer API (public).</small>
        </footer>
      </main>
    </div>
  )
}
