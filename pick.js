import crypto from 'crypto'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { name, dob } = req.body || {}
  if (!name || !dob) return res.status(400).json({ error: 'name and dob required' })

  // Build seed from normalized input
  const seed = (name.trim().toLowerCase() + '|' + dob.trim()).normalize('NFKC')
  // Hash to get deterministic number
  const h = crypto.createHash('sha256').update(seed).digest('hex')
  const num = parseInt(h.slice(0, 16), 16)

  // Fetch drivers list from Ergast Developer API (returns paged results)
  const limit = 1000
  const url = `https://ergast.com/api/f1/drivers.json?limit=${limit}`

  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error('Ergast API error: ' + r.status)
    const j = await r.json()
    const drivers = j?.MRData?.DriverTable?.Drivers || []

    if (drivers.length === 0) {
      return res.status(500).json({ error: 'Drivers list is empty' })
    }

    // Choose index deterministically
    const idx = num % drivers.length
    const d = drivers[idx]

    // Return simplified driver info
    return res.status(200).json({
      name: d.givenName + (d.familyName ? (' ' + d.familyName) : ''),
      driverId: d.driverId,
      url: d.url,
      nationality: d.nationality || null
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to fetch drivers: ' + err.message })
  }
}
