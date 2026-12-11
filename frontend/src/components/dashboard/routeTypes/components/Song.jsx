import { useState } from 'react'
import useRQGlobalState from '../../../../utils/useRQGlobalState'
import { songDetails } from '../../../../api/apiMethods'
import { FaPlay } from 'react-icons/fa6'
import { MdExplicit } from 'react-icons/md'
import { useNavigate } from 'react-router-dom'

const Song = ({
  id,
  songData,
  index,
  name,
  artistName,
  time,
  explicit,
  type,
  menu,
}) => {
  const [hover, setHover] = useState(false)
  const [data, setData] = useRQGlobalState('playbackQueue', null)
  const navigate = useNavigate()

  const handleClick = async (newId) => {
    if (type === 'discography') {
      navigate(`/dashboard/album/${newId}`)
    } else {
      const { data } = await songDetails(newId)
      setData(data)
    }
  }

  function formatTime(time) {
    if (time) {
      const minutes = Math.floor(time / 60)
      const seconds = Math.floor(time % 60)
      return `${minutes}:${seconds.toString().padStart(2, '0')}`
    }
  }

  return (
    <div className={menu === 'search' ? 'min-w-0' : 'mx-1 min-w-0 sm:ml-7 sm:mr-9'}>
      <div
        className='relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center justify-between gap-2 rounded-md px-2 py-2 hover:cursor-pointer hover:bg-[#353535] sm:grid-cols-5 sm:gap-0 sm:px-5 sm:pr-8'
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onClick={() => handleClick(songData?.id || id)}
      >
        <div
          className={
            menu === 'search' || menu === 'liked'
              ? 'col-span-1 flex min-w-0 items-center gap-2 sm:col-span-3 sm:gap-4'
              : 'col-span-1 flex min-w-0 items-center gap-2 sm:col-span-4 sm:gap-4'
          }
        >
          <h1
            className={
              index + 1 < 10
                ? 'mr-3 pt-2 text-sm font-medium'
                : 'mr-1 pt-2 text-sm font-medium'
            }
          >
            {hover ? (
              <FaPlay className='mt-1 ml-[-6px] pl-1' size={12} />
            ) : (
              index + 1
            )}
          </h1>
          <div className='flex text-sm'>
            {type && (
              <img
                className='mr-1 h-10 w-10 shrink-0 rounded-sm object-cover sm:mr-3'
                src={
                  type === 'liked' || type === 'customPlaylists'
                    ? songData?.image
                    : songData?.image[2]?.link
                }
              />
            )}
            <div className='min-w-0'>
              <h1
                className={
                  type === 'artist'
                    ? 'truncate text-[16px] font-medium'
                    : 'truncate font-bold'
                }
              >
                {songData?.name || name || 'Unknown'}
              </h1>
              <h1 className='flex opacity-80'>
                {songData?.explicitContent == 1 ||
                  (explicit && <MdExplicit size={20} className='opacity-80' />)}
                {type != 'artist' ||
                  (type != 'customPlaylists' && (
                    <>
                      {(songData?.primaryArtists?.length > 0 &&
                        songData?.primaryArtists[0]?.name) ||
                        songData?.primaryArtists ||
                        artistName ||
                        songData?.artist ||
                        'Unknown'}
                    </>
                  ))}
              </h1>
            </div>
          </div>
        </div>
        <div
          className={
            menu === 'search' || menu === 'liked'
              ? 'col-span-1 flex min-w-0 items-center justify-end gap-2 sm:col-span-2 sm:justify-between'
              : 'col-span-1 flex justify-end sm:absolute sm:right-8'
          }
        >
          {(menu === 'search' || menu === 'liked') && (
            <h1 className='hidden truncate pt-3 text-sm font-medium opacity-80 sm:block'>
              {songData?.album?.name || songData?.album}
            </h1>
          )}
          <h1 className='pt-2 font-medium p-2 text-sm opacity-80'>
            {type != 'discography' && type != 'customPlaylists'
              ? formatTime(songData?.duration) || time || '0:00'
              : songData?.songCount || songData?.songs?.length + ' Songs'}
          </h1>
        </div>
      </div>
    </div>
  )
}

export default Song
