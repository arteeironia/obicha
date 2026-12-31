import {after} from 'next/server'

// One entry per loader per warm server. Only use for anonymous, argument-free data.
export function publicSnapshot<T>(load: () => Promise<T>, valid: (value:T)=>boolean = () => true) {
  let last: {value:T; at:number} | undefined
  let pending: Promise<T> | undefined
  let retryAt = 0

  function refresh() {
    if (!pending) {
      pending = load().then(value => {
        if (valid(value)) last = {value, at: Date.now()}
        else if (last) throw new Error('Atualização vazia da vitrine')
        return value
      }).finally(() => { pending = undefined })
    }
    return pending
  }

  return async function read(): Promise<T> {
    const now = Date.now()
    if (!last || now - last.at >= 15 * 60_000) {
      last = undefined
      return refresh()
    }
    if (now - last.at >= 60_000 && now >= retryAt && !pending) {
      retryAt = now + 15_000
      after(async () => {
        try { await refresh() }
        catch (error) { console.error('Vitrine mantida após falha na atualização', error) }
      })
    }
    return last.value
  }
}
