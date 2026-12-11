import { useEffect, useState } from 'react'
import {
  FaCirclePlay,
  FaCirclePause,
  FaRepeat,
  FaShuffle,
  FaForwardStep,
  FaBackwardStep,
} from 'react-icons/fa6'
import useRQGlobalState from '../../../utils/useRQGlobalState'
import usePlayerElement from '../../../utils/playerElement'
import { pushHistory, popHistory } from '../../../utils/playbackHistory'

// Hover-only accent. It is wrapped in a hover media query so a tap on a touch
// screen never leaves the icon stuck in the accent colour.
const idle =
  'text-white/60 transition-colors [@media(hover:hover)]:hover:text-[#1db954]'

const VARIANTS = {
  mini: {
    wrap: 'gap-0.5',
    hit: 'h-10 w-10',
    side: 'h-[18px] w-[18px]',
    playHit: 'h-10 w-10',
    play: 'h-9 w-9',
  },
  sheet: {
    wrap: 'gap-6',
    hit: 'h-14 w-14',
    side: 'h-8 w-8',
    playHit: 'h-16 w-16',
    play: 'h-16 w-16',
  },
}

// Fisher-Yates shuffle / Knuth shuffle algorithm
function shuffleItems(array) {
  const shuffledArray = array.slice()
  for (let i = shuffledArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]]
  }
  return shuffledArray
}

/**
 * variant:
 *  - 'default' desktop row (shuffle, previous, play, next, repeat)
 *  - 'mini'    compact previous / play / next for the floating mobile player
 *  - 'sheet'   large previous / play / next for the mobile Now Playing sheet
 */
const ControllerButtons = ({ variant = 'default' }) => {
  const audio = usePlayerElement()
  const [playbackDetails, setPlaybackDetails] =
    useRQGlobalState('playbackQueue')
  const [playing, setPlaying] = useState(false)
  const [isLooping, setLooping] = useState(false)
  const queue = playbackDetails?.data

  // Mirror the real <audio> state, whoever changed it.
  useEffect(() => {
    if (!audio) return
    const sync = () => setPlaying(!audio.paused)
    sync()
    setLooping(audio.loop)
    audio.addEventListener('play', sync)
    audio.addEventListener('pause', sync)
    return () => {
      audio.removeEventListener('play', sync)
      audio.removeEventListener('pause', sync)
    }
  }, [audio])

  function togglePlay() {
    if (!audio) return
    if (audio.paused) {
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }

  function handleNext() {
    if (!queue || queue.length < 2) {
      if (audio) audio.currentTime = 0
      return
    }
    pushHistory(queue[0])
    setPlaybackDetails(queue.slice(1))
  }

  function handlePrevious() {
    // Like most players: past the first few seconds, "previous" restarts.
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      return
    }
    const previous = popHistory()
    if (!previous) {
      if (audio) audio.currentTime = 0
      return
    }
    const rest = (queue || []).filter((song) => song?.id !== previous.id)
    setPlaybackDetails([previous, ...rest])
  }

  // One-shot: reshuffles what is coming up. It holds no on/off state.
  function handleShuffle() {
    if (!queue || queue.length < 3) return
    const [firstItem, ...restItems] = queue
    setPlaybackDetails([firstItem, ...shuffleItems(restItems)])
  }

  function handleLoop() {
    if (!audio) return
    audio.loop = !audio.loop
    setLooping(audio.loop)
  }

  const PlayIcon = playing ? FaCirclePause : FaCirclePlay
  const playLabel = playing ? 'Pause' : 'Play'

  if (variant === 'mini' || variant === 'sheet') {
    const v = VARIANTS[variant]
    return (
      <div className={`flex items-center justify-center ${v.wrap}`}>
        <button
          type='button'
          aria-label='Previous'
          onClick={handlePrevious}
          className={`flex items-center justify-center rounded-full active:scale-90 ${v.hit} ${idle}`}
        >
          <FaBackwardStep className={v.side} />
        </button>
        <button
          type='button'
          aria-label={playLabel}
          onClick={togglePlay}
          className={`flex items-center justify-center rounded-full transition active:scale-95 ${v.playHit}`}
        >
          <PlayIcon className={v.play} />
        </button>
        <button
          type='button'
          aria-label='Next'
          onClick={handleNext}
          className={`flex items-center justify-center rounded-full active:scale-90 ${v.hit} ${idle}`}
        >
          <FaForwardStep className={v.side} />
        </button>
      </div>
    )
  }

  return (
    <div className='my-1 flex items-center justify-center gap-3 lg:gap-5'>
      <button
        type='button'
        aria-label='Shuffle'
        onClick={handleShuffle}
        className={`hidden lg:block ${idle}`}
      >
        <FaShuffle className='h-5 w-5 lg:h-6 lg:w-6' />
      </button>

      <button
        type='button'
        aria-label='Previous'
        onClick={handlePrevious}
        className={idle}
      >
        <FaBackwardStep className='h-[25px] w-[25px] lg:h-7 lg:w-7' />
      </button>

      <button
        type='button'
        aria-label={playLabel}
        onClick={togglePlay}
        className='flex min-h-11 min-w-11 items-center justify-center lg:min-h-0 lg:min-w-0'
      >
        <PlayIcon className='h-[35px] w-[35px] lg:h-10 lg:w-10' />
      </button>

      <button
        type='button'
        aria-label='Next'
        onClick={handleNext}
        className={idle}
      >
        <FaForwardStep className='h-[25px] w-[25px] lg:h-7 lg:w-7' />
      </button>

      <button
        type='button'
        aria-label='Repeat'
        onClick={handleLoop}
        className={`hidden lg:block ${isLooping ? 'text-[#1db954]' : idle}`}
      >
        <FaRepeat className='h-5 w-5 lg:h-6 lg:w-6' />
      </button>
    </div>
  )
}

export default ControllerButtons
