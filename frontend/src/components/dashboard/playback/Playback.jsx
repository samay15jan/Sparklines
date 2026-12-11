import { useEffect, lazy, useRef } from 'react'
import styled from 'styled-components'
import tw from 'twin.macro'
import { useDocumentTitle } from '@uidotdev/usehooks'
import { useLocation } from 'react-router-dom'
import useRQGlobalState from '../../../utils/useRQGlobalState'
import { artistSongs, recommendedSongs } from '../../../api/apiMethods'
import { pushHistory } from '../../../utils/playbackHistory'
import { clearPlayerElement, setPlayerElement } from '../../../utils/playerElement'
const AudioDetails = lazy(() => import('./AudioDetails'))
const AudioVisualizer = lazy(() => import('./AudioVisualizer'))
const AudioController = lazy(() => import('./AudioController'))
const ControllerButtons = lazy(() => import('./ControllerButtons'))
const SeekBar = lazy(() => import('./Seekbar'))
const MenuButtons = lazy(() => import('./MenuButtons'))
const VolumeController = lazy(() => import('./VolumeController'))

const SubContainer = styled.div`
  ${tw`grid h-full grid-cols-[minmax(200px,1fr)_2fr_minmax(200px,1fr)] items-center gap-6`}
`

const Player = () => {
  const audioRef = useRef()
  const [playbackDetails, setPlaybackDetails] =
    useRQGlobalState('playbackQueue')
  const [currentSong, setCurrentSong] = useRQGlobalState('currentSong', null)
  const [id, setId] = useRQGlobalState(
    'currentId',
    currentSong?.data?.id ?? null
  )
  const pauseRestoredSong = useRef(
    Boolean(currentSong?.data?.id || playbackDetails?.data?.length)
  )
  const location = useLocation()
  let currentPath = location.pathname

  useEffect(() => {
    if (!currentSong?.data) return
    setId(currentSong?.data?.id)
    if (!id) {
      setId(currentSong?.data?.id)
    }
  }, [currentSong, id])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    setPlayerElement(audio)
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      clearPlayerElement(audio)
    }
  }, [])

  useEffect(() => {
    if (!playbackDetails?.isPending && playbackDetails?.data != null) {
      setPlaybackDetails(playbackDetails?.data)
      setCurrentSong(playbackDetails?.data[0])
    }
  }, [playbackDetails?.isPending, playbackDetails?.data])

  useEffect(() => {
    if (!currentSong?.data || playbackDetails?.data?.length) return
    setPlaybackDetails([currentSong.data])
  }, [currentSong?.data?.id, playbackDetails?.data])

  useEffect(() => {
    const audio = audioRef.current
    const source = currentSong?.data?.downloadUrl?.[4]?.link
    if (!audio || !source) return

    if (pauseRestoredSong.current) {
      pauseRestoredSong.current = false
      audio.pause()
      return
    }

    audio.play().catch(() => {})
  }, [currentSong?.data?.id, currentSong?.data?.downloadUrl?.[4]?.link])

  // Handle Queue
  useEffect(() => {
    const audioElement = audioRef?.current
    if (!audioElement) return

    const handleSongEnd = () => {
      if (!playbackDetails?.data) return
      pushHistory(playbackDetails.data[0])
      const newData = playbackDetails.data.filter(
        (song) => song?.id != id?.data
      )
      setPlaybackDetails(newData)
      setCurrentSong(newData[0])
    }
    audioElement.addEventListener('ended', handleSongEnd)
    return () => audioElement.removeEventListener('ended', handleSongEnd)
  }, [audioRef?.current?.currentTime, playbackDetails?.data])

  // fetch new data for queue
  useEffect(() => {
    if (playbackDetails?.data?.length == 1) {
      fetchNewData()
    }
  }, [playbackDetails?.data])

  async function fetchNewData() {
    let isPublic = currentPath.startsWith('/public/')
    const songId = playbackDetails?.data[0]?.id
    const artistsId = playbackDetails?.data[0]?.primaryArtistsId?.split(',')
    const albumsResponse = isPublic
      ? await artistSongs(artistsId[0], 1, 'latest')
      : await recommendedSongs(songId)
    if (!isPublic && albumsResponse?.data) {
      const updatedData = [playbackDetails?.data[0], ...albumsResponse.data]

      setPlaybackDetails(updatedData)
    }

    if (isPublic && albumsResponse?.data?.results) {
      const updatedData = [
        playbackDetails?.data[0],
        ...albumsResponse.data.results,
      ]

      setPlaybackDetails(updatedData)
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={currentSong?.data?.downloadUrl?.[4]?.link || undefined}
        preload='metadata'
      />
    </>
  )
}

const Playback = ({ isPublic, onOpenArtistsPanel }) => {
  const [currentSong] = useRQGlobalState('currentSong', null)
  const [, setSelectedScreen] = useRQGlobalState('contentPlay', 'nowPlaying')

  // Set Webpage Title
  useDocumentTitle(
    currentSong?.data?.name
      ? `${currentSong.data.name} - ${currentSong.data.primaryArtists || 'Sparklines'}`
      : 'Sparklines - A music streaming platform'
  )

  function handleExpandNowPlaying() {
    setSelectedScreen('nowPlaying')
    onOpenArtistsPanel?.()
  }

  const stop = (e) => e.stopPropagation()

  return (
    <>
      {!isPublic && (
        <div className='w-full text-sm font-semibold lg:h-24 lg:border-t lg:border-white/10 lg:bg-black lg:px-6'>
          {/* Desktop: full bar with seek, volume and secondary controls */}
          <div className='hidden h-full lg:block'>
            <SubContainer>
              <div className='flex min-w-0 items-center'>
                <AudioDetails />
                <AudioVisualizer />
              </div>
              <AudioController />
              <div className='flex justify-end'>
                <MenuButtons onOpenArtistsPanel={onOpenArtistsPanel} />
                <VolumeController />
              </div>
            </SubContainer>
          </div>

          {/* Mobile: floating glass pill. Tapping the row (outside the
              controls and the seek bar) expands to Now Playing. */}
          {currentSong?.data && (
            <div className='pointer-events-auto rounded-[28px] border border-white/15 bg-white/10 px-2.5 pb-1.5 pt-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden'>
              <div
                className='flex cursor-pointer items-center gap-1'
                onClick={handleExpandNowPlaying}
              >
                <div className='flex min-w-0 flex-1 items-center'>
                  <AudioDetails />
                </div>
                <div onClick={stop}>
                  <ControllerButtons variant='mini' />
                </div>
              </div>
              <div className='px-1' onClick={stop}>
                <SeekBar />
              </div>
            </div>
          )}
        </div>
      )}
      {isPublic && (
        <div className='relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4 px-4 sm:mt-10'>
          <AudioController />
          <MenuButtons isPublic='true' />
          <VolumeController isPublic='true' />
        </div>
      )}
      <Player />
    </>
  )
}

export default Playback
