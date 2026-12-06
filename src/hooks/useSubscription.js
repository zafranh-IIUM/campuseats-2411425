import { useEffect, useState } from 'react'

// One hook for any "subscribeTo…" service function. deps = the arguments it needs.
export function useSubscription(subscribe, deps, initial = null) {
  const key = deps.map((d) => String(d)).join('|')
  const ready = !deps.some((d) => d == null)
  const [state, setState] = useState({ key: null, data: initial, error: null })

  useEffect(() => {
    if (!ready) return // wait until e.g. user.uid exists
    const unsubscribe = subscribe(
      ...deps,
      (value) => setState({ key, data: value, error: null }),
      (err) => setState((prev) => ({ key, data: prev.data, error: err.message })),
    )
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscribe, ready, key])

  const settled = state.key === key
  return {
    data: settled ? state.data : initial,
    loading: !settled,
    error: settled ? state.error : null,
  }
}
