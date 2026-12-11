import { useEffect, useState, lazy } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MdMusicNote } from 'react-icons/md'
import { useDocumentTitle } from '@uidotdev/usehooks'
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
  const [loadError, setLoadError] = useState('')
  const [retry, setRetry] = useState(0)

  useDocumentTitle(
    song?.name
      ? `${song.name} - ${song.primaryArtists || 'Sparklines'}`
      : 'Sparklines - Shared song'
  )

  useEffect(() => {
    let cancelled = false

    async function loadSong() {
      setLoading(true)
      setSong(null)
      setLoadError('')
      try {
        const response = await songDetails(id)
        const nextSong = response?.data?.[0]
        if (!nextSong) throw new Error('This shared song could not be found.')
        if (cancelled) return

        setSong(nextSong)
        setCurrentSong(nextSong)
        setPlaybackDetails([nextSong])

      } catch (error) {
        console.error('Unable to load public song:', error)
        if (!cancelled) {
          setLoadError(error.message || 'Unable to load this song right now.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (id) loadSong()
    else {
      setLoadError('This shared link is missing a song ID.')
      setLoading(false)
    }
    return () => {
      cancelled = true
    }
  }, [id, retry])

  return (
    <main className='relative min-h-screen w-full overflow-x-hidden bg-[#0f0f0f] pb-8 text-white'>
      <TsParticles />
      <header className='relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6'>
        <Link to='/' className='flex items-center gap-2 font-bold tracking-wide'>
          <span className='flex h-9 w-9 items-center justify-center rounded-full bg-white/10'>
            <MdMusicNote size={22} />
          </span>
          Sparklines
        </Link>
        <Link
          to='/'
          className='rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/20'
        >
          Explore music
        </Link>
      </header>
      {loading && (
        <div className='relative z-10 flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center'>
          <div className='h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white' />
          <p className='text-sm opacity-70'>Loading shared song…</p>
        </div>
      )}
      {!loading && song && (
        <div className='relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 pb-8 pt-5 sm:gap-8 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:pt-10'>
          <section className='flex min-w-0 flex-col items-center rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.03] p-5 sm:p-8'>
            <div className='w-full max-w-sm overflow-hidden rounded-2xl shadow-2xl'>
              {song.image?.[2]?.link || song.image?.[1]?.link ? (
                <img
                  src={song.image?.[2]?.link || song.image?.[1]?.link}
                  alt={`${song.name || 'Song'} cover`}
                  className='aspect-square w-full object-cover'
                />
              ) : (
                <div className='flex aspect-square w-full items-center justify-center bg-white/10 text-white/50'>
                  <MdMusicNote size={72} />
                </div>
              )}
            </div>
            <div className='mt-6 w-full max-w-sm text-center'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-white/50'>Shared song</p>
              <h1 className='mt-2 break-words text-2xl font-bold sm:text-3xl'>
                {song.name || 'Untitled song'}
              </h1>
              <p className='mt-2 break-words text-sm opacity-70'>
                {song.primaryArtists || 'Unknown artist'}
              </p>
              {song.album?.name && (
                <p className='mt-1 break-words text-xs opacity-50'>
                  {song.album.name}
                </p>
              )}
            </div>
          </section>
          <section className='min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]'>
            <ArtistsScreen isPublic='true' />
          </section>
          <section className='col-span-1 min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-3 sm:p-5 lg:col-span-2'>
            <Playback isPublic='true' />
          </section>
        </div>
      )}
      {!loading && !song && (
        <div className='relative z-10 flex min-h-[60vh] flex-col items-center justify-center px-5 text-center'>
          <MdMusicNote size={44} className='mb-3 opacity-50' />
          <h1 className='text-xl font-semibold'>Song unavailable</h1>
          <p role='status' className='mt-2 max-w-md text-sm opacity-60'>
            {loadError || 'This shared song is unavailable.'}
          </p>
          <button
            type='button'
            onClick={() => setRetry((count) => count + 1)}
            className='mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/80'
          >
            Try again
          </button>
        </div>
      )}
    </main>
  )
}

export default Public
