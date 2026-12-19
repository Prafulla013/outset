import { SEEN_KEY } from './brand'
import { useStudio } from './store'

const HEARTBEAT_MS = 5000

export function startSessionGuard() {
  const touch = () => localStorage.setItem(SEEN_KEY, String(Date.now()))

  const leave = () => {
    touch()
    void useStudio.getState().saveNow()
  }

  const onVisibility = () => {
    if (document.visibilityState === 'hidden') leave()
    else touch()
  }

  touch()
  const timer = setInterval(touch, HEARTBEAT_MS)
  window.addEventListener('pagehide', leave)
  window.addEventListener('beforeunload', leave)
  document.addEventListener('visibilitychange', onVisibility)

  return () => {
    clearInterval(timer)
    window.removeEventListener('pagehide', leave)
    window.removeEventListener('beforeunload', leave)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
