import { useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import queryClient from './queryClient'

const useRQGlobalState = (key, initialData) => {
  let resolvedInitialData = initialData ?? null
  const persistentPlaybackKey =
    key === 'currentSong' || key === 'playbackQueue'
  if (
    persistentPlaybackKey &&
    resolvedInitialData == null &&
    typeof window !== 'undefined'
  ) {
    const userId = localStorage.getItem('userId')
    if (userId) {
      try {
        resolvedInitialData = JSON.parse(
          localStorage.getItem(`${key}:${userId}`)
        ) ?? resolvedInitialData
      } catch {
        resolvedInitialData = null
      }
    }
  }

  const queryResult = useQuery({
    queryKey: [key],
    queryFn: () => resolvedInitialData,
  })

  const setData = useCallback((value) => {
    queryClient.setQueryData([key], value)
    if (
      (key === 'currentSong' || key === 'playbackQueue') &&
      typeof window !== 'undefined'
    ) {
      const userId = localStorage.getItem('userId')
      const playbackValue = queryClient.getQueryData([key])
      if (userId && playbackValue != null) {
        localStorage.setItem(`${key}:${userId}`, JSON.stringify(playbackValue))
      }
    }
  }, [key])

  return [queryResult, setData]
}

export default useRQGlobalState
