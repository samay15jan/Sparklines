import { useEffect, useState } from 'react'
import styled from 'styled-components'
import tw from 'twin.macro'
import useRQGlobalState from '../../../utils/useRQGlobalState'

const Container = styled.div`
  ${tw`flex w-full items-center gap-2 lg:gap-3`}
`
const TimeLabel = ({ show, children }) => (
  <label
    className={`text-[11px] tabular-nums opacity-60 lg:block lg:text-xs ${
      show ? 'block' : 'hidden'
    }`}
  >
    {children}
  </label>
)
const SeekingBar = styled.input`
  ${tw`w-full`}
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;

  height: 16px; /* tall hit area, the visible track is still 4px */
  background: transparent;
  border-radius: 20px;
  outline: none;
  cursor: pointer;

  /* Chrome / Safari / Edge */
  &::-webkit-slider-runnable-track {
    width: 100%;
    height: 4px;
    border-radius: 20px;
    background: ${({ $progress = 0 }) =>
      `linear-gradient(
        to right,
        #ffffff 0%,
        #ffffff ${$progress}%,
        #4d4d4d ${$progress}%,
        #4d4d4d 100%
      )`};
  }

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    margin-top: -3px;

    width: 10px;
    height: 10px;
    border-radius: 50%;

    background-color: #ffffff;
    opacity: ${({ $thumb }) => ($thumb ? 1 : 0)};
    transition: opacity 0.1s;
  }

  &:hover::-webkit-slider-thumb {
    opacity: 1;
  }

  /* Firefox */
  &::-moz-range-track {
    height: 4px;
    border-radius: 20px;
    background-color: #4d4d4d;
  }

  &::-moz-range-progress {
    height: 4px;
    border-radius: 20px;
    background-color: #ffffff;
  }

  &::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border: none;
    border-radius: 50%;
    background-color: #ffffff;
    opacity: ${({ $thumb }) => ($thumb ? 1 : 0)};
  }

  &:hover::-moz-range-thumb {
    opacity: 1;
  }
`

const Seekbar = ({ showTimes = false, alwaysShowThumb = false }) => {
  const [playerRef] = useRQGlobalState('playerRef', null)
  const audio = playerRef?.data
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (!audio) return
    const update = () => {
      setCurrentTime(audio.currentTime || 0)
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    }
    update()
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', update)
    audio.addEventListener('durationchange', update)
    return () => {
      audio.removeEventListener('timeupdate', update)
      audio.removeEventListener('loadedmetadata', update)
      audio.removeEventListener('durationchange', update)
    }
  }, [audio])

  const handleSeekChange = (event) => {
    const newTime = parseFloat(event.target.value)
    if (audio) {
      audio.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  function formatTime(time) {
    if (!time || !Number.isFinite(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const progress = duration ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <>
      {playerRef && (
        <Container>
          <TimeLabel show={showTimes}>{formatTime(currentTime)}</TimeLabel>

          <SeekingBar
            type='range'
            aria-label='Seek'
            min='0'
            max={duration || 100}
            step='0.1'
            value={currentTime || 0}
            onChange={handleSeekChange}
            $progress={progress}
            $thumb={alwaysShowThumb}
          />

          <TimeLabel show={showTimes}>{formatTime(duration)}</TimeLabel>
        </Container>
      )}
    </>
  )
}

export default Seekbar
