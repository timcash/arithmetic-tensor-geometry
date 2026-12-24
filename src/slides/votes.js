import { useState, useEffect, useRef } from 'react'

const deployed = import.meta.env.MODE === 'pages'
const endpoint = import.meta.env.VITE_EXAMPLES_URL
const prefix = 'atg-examples-v1:'

// Load the anonymous Apps Script frame only after an explicit vote. The inner
// Google frame sends a ready signal addressed to the production site.
function remoteVote(payload) {
  if (!endpoint) throw Error('Voting unavailable')
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID()
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.title = 'Submit example request'
    frame.src = endpoint + '?id=' + id
    const timeout = setTimeout(() => finish(null), 25000)
    function finish(result) {
      clearTimeout(timeout)
      window.removeEventListener('message', receive)
      frame.remove()
      if (result) resolve(result)
      else reject(Error('Vote failed'))
    }
    function receive(event) {
      const msg = event.data
      if (
        msg?.type !== 'example-request' ||
        msg.id !== id ||
        !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(event.origin)
      )
        return
      if (msg.result === 'ready') event.source.postMessage({ ...payload, id }, event.origin)
      else finish(msg.result)
    }
    window.addEventListener('message', receive)
    document.body.append(frame)
  })
}
async function localVote({ concept, voter, voted }) {
  const r = await fetch('/api/example-requests/' + concept, {
    method: voted ? 'PUT' : 'DELETE',
    headers: { 'X-Vote-Id': voter },
  })
  if (!r.ok) throw Error('Vote failed')
  return r.json()
}

function read(key) {
  return JSON.parse(localStorage.getItem(prefix + key) || 'null')
}
export function useVotes(slide) {
  const [notice, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const [, refresh] = useState(0)
  useEffect(() => {
    const sync = () => refresh((n) => n + 1)
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 3200)
    return () => clearTimeout(timer)
  }, [notice])
  const key = slide.id
  let voted = false
  try {
    voted = !!read(key)?.voted
  } catch {
    /* Explain unavailable storage on click. */
  }
  async function requestExamples(remove = false) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    try {
      const record = read(key) ?? { voter: crypto.randomUUID(), voted: false }
      if (record.voted !== remove) return
      // Save the token before sending so a lost response can be retried safely.
      localStorage.setItem(prefix + key, JSON.stringify(record))
      const send = deployed ? remoteVote : localVote
      const result = await send({ concept: key, voter: record.voter, voted: !remove })
      if (result?.id !== key || result.voted !== !remove) throw Error('Unconfirmed vote')
      localStorage.setItem(prefix + key, JSON.stringify({ ...record, voted: result.voted }))
      notify((remove ? 'Request removed for ' : 'Requested more examples for ') + slide.title)
    } catch {
      notify('Could not confirm your request for ' + slide.title + '. Please try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return { voted, requestExamples, notice, busy, available: !deployed || !!endpoint }
}
