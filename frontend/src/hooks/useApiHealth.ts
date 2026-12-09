import { useEffect, useState } from 'react'
import { checkHealth } from '../services/calculatorApi'

export type ApiHealthStatus =
  | 'checking'
  | 'online'
  | 'offline'

const HEALTH_CHECK_INTERVAL = 5000

export function useApiHealth() {
  const [status, setStatus] =
    useState<ApiHealthStatus>('checking')

  useEffect(() => {
    let active = true
    let timeout: number | undefined

    async function refreshStatus() {
      const healthy = await checkHealth()

      if (!active) return

      setStatus(healthy ? 'online' : 'offline')

      timeout = window.setTimeout(
        refreshStatus,
        HEALTH_CHECK_INTERVAL,
      )
    }

    void refreshStatus()

    return () => {
      active = false

      if (timeout !== undefined) {
        window.clearTimeout(timeout)
      }
    }
  }, [])

  return status
}
