import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion'
import ColorThief from 'colorthief'
import {
  MdClose,
  MdIosShare,
  MdKeyboardArrowDown,
  MdMoreHoriz,
  MdOpenInFull,
} from 'react-icons/md'
import Options from '../routeTypes/components/Options'
import ControllerButtons from '../playback/ControllerButtons'
import SeekBar from '../playback/Seekbar'
import { QueueList } from './QueueScreen'
import DownloadURL from './DownloadURL'
const ShareScreen = lazy(() => import('./ShareScreen'))

// Every card in the module shares the same width, radius and padding.
const card =
  'snap-start scroll-mt-2 rounded-3xl border border-white/10 bg-white/[0.07] p-4'
// Queue and lyrics are the same height so the stack reads as one module.
const tallCard = `${card} h-[19rem]`

function parseLyrics(raw) {
  const out = []
  raw.split(/\[(.*?)\]/).forEach((part, index) => {
    if (index % 2 === 1) {
      out.push({ label: part })
      return
    }
    part
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const words = line.split(/\s+/)
        for (let i = 0; i < words.length; i += 8) {
          out.push({ line: words.slice(i, i + 8).join(' ') })
        }
      })
  })
  return out
}

const MobileNowPlaying = ({
  onClose,
  songData,
  artistData,
  queueData,
  lyricsData,
  handleMenu,
}) => {
  const y = useMotionValue(0)
  const scrollRef = useRef(null)
  const gesture = useRef({
    startX: 0,
    startY: 0,
    canDrag: false,
    active: false,
  })
  const [showQR, setShowQR] = useState(false)
  const [showCredits, setShowCredits] = useState(false)
  const [showLyrics, setShowLyrics] = useState(false)
  const [tint, setTint] = useState(null)

  const artists = songData?.primaryArtists?.split(',').slice(0, 2) || []
  const artistIds =
    songData?.primaryArtistsId?.replaceAll(' ', '').split(',') || []
  const url = `https://sparklines.samay15jan.com/public/${songData?.id}`
  const upcoming = queueData?.slice(1) || []
  const lyricLines = lyricsData?.data?.lyrics
    ? parseLyrics(lyricsData.data.lyrics)
    : []
  const previewLines = lyricLines.filter((item) => item.line).slice(0, 4)
  const hasLyrics = previewLines.length > 0

  // navigating from inside the sheet should reveal the page behind it
  function goTo(type, id) {
    handleMenu(type, id)
    onClose()
  }

  // album colour tints the sheet and the lyrics card
  useEffect(() => {
    const src = songData?.image?.[2]?.link
    if (!src) return
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.src = src
    img.onload = () => {
      try {
        const color = new ColorThief().getColor(img)
        if (!cancelled) setTint(color.join(','))
      } catch (error) {
        // image host without CORS: keep the neutral look
      }
    }
    return () => {
      cancelled = true
    }
  }, [songData?.image])

  // ---- swipe down to close -------------------------------------------------
  // Only starts when everything scrollable under the finger is at its top, so
  // normal scrolling (and the inner queue list) keep working.
  function atTop(target) {
    const inner = target?.closest?.('[data-inner-scroll]')
    return (
      (scrollRef.current?.scrollTop ?? 0) <= 0 && (inner?.scrollTop ?? 0) <= 0
    )
  }

  function onTouchStart(e) {
    const touch = e.touches[0]
    gesture.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      active: false,
      canDrag:
        !e.target.closest?.('input[type=range], [data-no-drag]') &&
        atTop(e.target),
    }
  }

  function onTouchMove(e) {
    const g = gesture.current
    if (!g.canDrag) return
    const touch = e.touches[0]
    const dy = touch.clientY - g.startY
    const dx = Math.abs(touch.clientX - g.startX)
    if (!g.active) {
      if (dy > 10 && dy > dx && atTop(e.target)) g.active = true
      else return
    }
    y.set(Math.max(0, dy))
  }

  function onTouchEnd() {
    const g = gesture.current
    if (!g.active) return
    g.active = false
    if (y.get() > 110) {
      onClose()
    } else {
      animate(y, 0, { type: 'spring', stiffness: 420, damping: 38 })
    }
  }

  const offscreen = typeof window !== 'undefined' ? window.innerHeight : 800

  return (
    <>
      {/* click outside the sheet closes it */}
      <motion.div
        key='np-backdrop'
        className='fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm lg:hidden'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      <motion.div
        key='np-sheet'
        role='dialog'
        aria-label='Now playing'
        className='fixed inset-x-0 bottom-0 z-[70] flex h-[92dvh] flex-col overflow-hidden rounded-t-[32px] border-t border-white/10 bg-[#0f0f0f] text-white shadow-2xl lg:hidden'
        style={{
          y,
          backgroundImage: tint
            ? `linear-gradient(to bottom, rgba(${tint},0.5), #0f0f0f 60%)`
            : undefined,
        }}
        initial={{ y: offscreen }}
        animate={{ y: 0 }}
        exit={{ y: offscreen }}
        transition={{ type: 'spring', damping: 32, stiffness: 300 }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        {/* top bar */}
        <div className='flex shrink-0 touch-none flex-col items-center px-4 pb-2 pt-2'>
          <div className='mb-2 h-1 w-10 rounded-full bg-white/30' />
          <div className='flex w-full items-center justify-between'>
            <button
              type='button'
              aria-label='Close now playing'
              onClick={onClose}
              className='flex h-10 w-10 items-center justify-center rounded-full bg-white/10 active:scale-95'
            >
              <MdKeyboardArrowDown size={26} />
            </button>
            <div className='min-w-0 px-3 text-center'>
              <p className='text-[10px] font-semibold uppercase tracking-widest opacity-60'>
                Now playing
              </p>
              <p className='truncate text-xs font-semibold'>
                {songData?.album?.name}
              </p>
            </div>
            <button
              type='button'
              aria-label={showQR ? 'Close share' : 'Share'}
              onClick={() => setShowQR((value) => !value)}
              className='flex h-10 w-10 items-center justify-center rounded-full bg-white/10 active:scale-95'
            >
              {showQR ? <MdClose size={22} /> : <MdIosShare size={22} />}
            </button>
          </div>
        </div>

        {/* one continuous module: now playing, queue, lyrics, artist */}
        <div
          ref={scrollRef}
          className='min-h-0 flex-1 snap-y snap-proximity overflow-y-auto overscroll-contain px-4 pb-10 pt-1'
        >
          <div className='mx-auto flex w-full max-w-md flex-col gap-3'>
            {/* Now playing */}
            <section className={card}>
              {showQR ? (
                <Suspense fallback={<div className='aspect-square w-full' />}>
                  <ShareScreen newURL={url} />
                </Suspense>
              ) : (
                <img
                  className='aspect-square w-full rounded-2xl object-cover shadow-2xl'
                  src={songData?.image?.[2]?.link}
                  alt=''
                />
              )}

              <div className='mt-4 flex items-start justify-between gap-3'>
                <div className='min-w-0'>
                  <h1
                    className='truncate text-xl font-bold'
                    onClick={() => goTo('track', songData?.id)}
                  >
                    {songData?.name}
                  </h1>
                  <div className='mt-0.5 flex flex-wrap gap-x-1 text-sm opacity-70'>
                    {artists.map((name, index) => (
                      <span
                        key={index}
                        onClick={() => goTo('artist', artistIds[index])}
                      >
                        {name}
                        {index < artists.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <div className='flex shrink-0 items-center gap-4 pt-1 [&>div]:!m-0'>
                  <Options
                    type='liked'
                    id={songData?.id}
                    image={songData?.image?.[2]?.link}
                    name={songData?.name}
                    artist={songData?.primaryArtists?.split(',')?.[0]}
                    artistId={artistIds[0]}
                    album={songData?.album?.name}
                    albumId={songData?.album?.id}
                    duration={songData?.duration}
                  />
                  <Options
                    type='customPlaylists'
                    id={songData?.id}
                    image={songData?.image?.[2]?.link}
                    name={songData?.name}
                    artist={songData?.primaryArtists?.split(',')?.[0]}
                    artistId={artistIds[0]}
                    album={songData?.album?.name}
                    albumId={songData?.album?.id}
                    duration={songData?.duration}
                  />
                  <DownloadURL songData={songData} />
                </div>
              </div>

              <div className='mt-3'>
                <SeekBar showTimes alwaysShowThumb />
              </div>
              <div className='mt-1'>
                <ControllerButtons variant='sheet' />
              </div>
            </section>

            {/* Next in queue */}
            <section className={`${tallCard} flex flex-col !px-2 !pb-2`}>
              <div className='flex items-center justify-between px-2 pb-2'>
                <h2 className='text-base font-bold'>Next in queue</h2>
                {upcoming.length > 0 && (
                  <span className='text-xs font-semibold opacity-60'>
                    {upcoming.length} up next
                  </span>
                )}
              </div>
              <div
                data-inner-scroll
                className='min-h-0 flex-1 overflow-y-auto overscroll-contain'
              >
                {upcoming.length ? (
                  upcoming.map((song) => (
                    <div className='my-1' key={song?.id}>
                      <QueueList
                        queueData={queueData}
                        artists={song?.primaryArtists}
                        artistsIds={song?.primaryArtistsId}
                        image={song?.image?.[1]?.link}
                        id={song?.id}
                        name={song?.name}
                        handleMenu={goTo}
                      />
                    </div>
                  ))
                ) : (
                  <div className='flex h-full items-center justify-center text-sm opacity-50'>
                    Nothing queued yet
                  </div>
                )}
              </div>
            </section>

            {/* Lyrics: preview, tap to expand over the whole screen */}
            <section
              className={`${tallCard} relative flex flex-col overflow-hidden ${
                hasLyrics ? 'cursor-pointer' : ''
              }`}
              style={{
                background: tint
                  ? `linear-gradient(155deg, rgb(${tint}) 0%, rgba(${tint},0.6) 100%)`
                  : '#2a2a2a',
              }}
              onClick={() => hasLyrics && setShowLyrics(true)}
            >
              <div className='absolute inset-0 bg-black/25' />
              <div className='relative flex items-center justify-between'>
                <h2 className='text-base font-bold'>Lyrics</h2>
                {hasLyrics && (
                  <button
                    type='button'
                    aria-label='Expand lyrics'
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowLyrics(true)
                    }}
                    className='flex h-9 w-9 items-center justify-center rounded-full bg-black/30 active:scale-95'
                  >
                    <MdOpenInFull size={16} />
                  </button>
                )}
              </div>
              <div className='relative mt-3 flex-1 overflow-hidden'>
                {hasLyrics ? (
                  <div className='space-y-1 text-xl font-bold leading-snug'>
                    {previewLines.map((item, index) => (
                      <p key={index}>{item.line}</p>
                    ))}
                  </div>
                ) : (
                  <p className='flex h-full items-center justify-center text-sm opacity-60'>
                    Lyrics not available
                  </p>
                )}
              </div>
            </section>

            {/* About the artist (credits live behind the three dots) */}
            {artistData && (
              <section className={`${card} relative overflow-hidden !p-0`}>
                <button
                  type='button'
                  aria-label='Song credits'
                  onClick={() => setShowCredits(true)}
                  className='absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur-xl active:scale-95'
                >
                  <MdMoreHoriz size={20} />
                </button>
                <h2 className='absolute left-4 top-4 z-10 text-base font-bold drop-shadow'>
                  About the artist
                </h2>
                <img
                  className='h-60 w-full object-cover opacity-80'
                  src={artistData?.image?.[2]?.link}
                  alt=''
                />
                <div className='p-4'>
                  <h3
                    className='text-lg font-bold'
                    onClick={() => goTo('artist', artistData?.id)}
                  >
                    {artistData?.name}
                  </h3>
                  <p className='mt-1 text-sm opacity-70'>
                    {songData?.playCount?.toLocaleString()} monthly listeners
                  </p>
                  <p className='text-sm opacity-70'>
                    {artistData?.followerCount?.toLocaleString()} followers
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      </motion.div>

      {/* overlays are siblings of the sheet: a transformed parent would trap
          position:fixed inside it */}
      <AnimatePresence>
        {showLyrics && (
          <motion.div
            key='np-lyrics'
            className='fixed inset-0 z-[80] flex flex-col bg-[#0f0f0f] text-white lg:hidden'
            style={{
              backgroundImage: tint
                ? `linear-gradient(to bottom, rgb(${tint}), #0f0f0f 110%)`
                : undefined,
            }}
            initial={{ opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 48 }}
            transition={{ type: 'spring', damping: 32, stiffness: 300 }}
          >
            <div className='flex shrink-0 items-center gap-3 px-4 pb-2 pt-4'>
              <button
                type='button'
                aria-label='Close lyrics'
                onClick={() => setShowLyrics(false)}
                className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/30 active:scale-95'
              >
                <MdKeyboardArrowDown size={26} />
              </button>
              <div className='min-w-0'>
                <p className='truncate text-sm font-bold'>{songData?.name}</p>
                <p className='truncate text-xs opacity-70'>
                  {artists.join(', ')}
                </p>
              </div>
            </div>

            <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-40 pt-4'>
              {lyricLines.map((item, index) =>
                item.label ? (
                  <p
                    key={index}
                    className='mt-6 text-xs font-bold uppercase tracking-widest opacity-60'
                  >
                    {item.label}
                  </p>
                ) : (
                  <p
                    key={index}
                    className='mt-2 text-[26px] font-bold leading-tight'
                  >
                    {item.line}
                  </p>
                )
              )}
            </div>

            <div className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-6 pt-10'>
              <SeekBar showTimes alwaysShowThumb />
              <ControllerButtons variant='mini' />
            </div>
          </motion.div>
        )}

        {showCredits && (
          <motion.div
            key='np-credits'
            className='fixed inset-0 z-[90] flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm lg:hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCredits(false)}
          >
            <motion.div
              role='dialog'
              aria-label='Credits'
              className='w-full max-w-sm rounded-3xl border border-white/15 bg-[#1c1c1c] p-5 text-white shadow-2xl'
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-lg font-extrabold'>Credits</h2>
                <button
                  type='button'
                  aria-label='Close credits'
                  onClick={() => setShowCredits(false)}
                  className='flex h-9 w-9 items-center justify-center rounded-full bg-white/10 active:scale-95'
                >
                  <MdClose size={20} />
                </button>
              </div>
              <div className='space-y-3'>
                <div>
                  <div className='text-sm font-semibold'>Performed by</div>
                  <div className='flex flex-wrap gap-x-1 text-sm opacity-80'>
                    {artists.map((name, index) => (
                      <span
                        key={index}
                        onClick={() => {
                          setShowCredits(false)
                          goTo('artist', artistIds[index])
                        }}
                      >
                        {name}
                        {index < artists.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className='text-sm font-semibold'>Release date</div>
                  <div className='text-sm opacity-80'>
                    {songData?.releaseDate}
                  </div>
                </div>
                <div>
                  <div className='text-sm font-semibold'>Copyright</div>
                  <div className='text-sm opacity-80'>
                    {songData?.copyright}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default MobileNowPlaying
