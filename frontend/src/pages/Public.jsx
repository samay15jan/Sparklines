import { useEffect, useState, lazy } from 'react'
import { useParams } from 'react-router-dom'
import { songDetails } from '../api/apiMethods'
import TsParticles from '../components/public/TsParticles'
import useRQGlobalState from '../utils/useRQGlobalState'

const Playback = lazy(() => import('../components/dashboard/playback/Playback'))
import ArtistsScreen from '../components/dashboard/artistsScreen/ArtistsScreen'

const Public = () => {
  const { id } = useParams()
  const [, setCurrentSong] = useRQGlobalState('currentSong', null)
  const [, setPlaybackDetails] = useRQGlobalState('playbackQueue')
  const [song, setSong] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadSong() {
      setLoading(true)
      setSong(null)
      try {
        const response = await songDetails(id)
        const nextSong = response?.data?.[0]
        if (!nextSong || cancelled) return

        setSong(nextSong)
        setCurrentSong(nextSong)
        setPlaybackDetails([nextSong])

      } catch (error) {
        console.error('Unable to load public song:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (id) loadSong()
    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <main className='relative min-h-screen w-full overflow-x-hidden bg-[#0f0f0f] pb-8 text-white'>
      <TsParticles />
      {loading && (
        <div className='relative z-10 flex min-h-[70vh] items-center justify-center'>
          Loading song...
        </div>
      )}
      {!loading && song && (
        <div className='relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 pb-8 pt-16 sm:px-6 sm:pt-20 lg:grid-cols-2 lg:gap-12'>
          <section className='flex min-w-0 flex-col items-center justify-center'>
            <img
              src={song.image?.[2]?.link}
              alt={song.name || 'Song cover'}
              className='aspect-square w-full max-w-sm rounded-2xl object-cover shadow-2xl'
            />
            <h1 className='mt-6 break-words text-center text-2xl font-bold sm:text-3xl'>
              {song.name}
            </h1>
            <p className='mt-2 text-center text-sm opacity-70'>
              {song.primaryArtists}
            </p>
          </section>
          <section className='min-w-0 overflow-hidden rounded-2xl bg-white/5'>
            <ArtistsScreen isPublic='true' />
          </section>
          <section className='col-span-1 min-w-0 lg:col-span-2'>
            <Playback isPublic='true' />
          </section>
        </div>
      )}
      {!loading && !song && (
        <div className='relative z-10 flex min-h-[70vh] items-center justify-center'>
          Song unavailable.
        </div>
      )}
    </main>
  )
}

export default Public
