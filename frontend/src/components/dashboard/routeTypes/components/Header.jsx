import { useEffect } from 'react'
import ColorThief from 'colorthief'
import { MdVerified } from 'react-icons/md'

const Header = ({
  data,
  image,
  type,
  name,
  artistName,
  year,
  time,
  songCount,
  followerCount,
  dominantColor,
  verfied,
}) => {
  useEffect(() => {
    const newImage = new Image()
    newImage.crossOrigin = 'Anonymous'
    newImage.src = image
    newImage.onload = () => {
      const colorThief = new ColorThief()
      const color = colorThief.getPalette(newImage)
      const number = Math.floor(Math.random() * color.length)
      dominantColor(color[number])
    }
  }, [image])

  function trimTextToLetters(text, maxLength) {
    if (text.length <= maxLength) {
      return text
    } else {
      return text.slice(0, maxLength) + '...'
    }
  }

  return (
    <div>
      {data && (
        <div className='flex flex-col gap-4 pb-0 lg:pb-4 sm:flex-row sm:items-end sm:gap-6'>
          {image && (
            <img
              className={
                type
                  ? 'h-40 w-40 shrink-0 rounded-lg object-cover drop-shadow-md sm:h-48 sm:w-48'
                  : 'h-40 w-40 shrink-0 rounded-full object-cover drop-shadow-md sm:h-48 sm:w-48'
              }
              src={image}
              style={{ boxShadow: `0 0 50px 10px rgba(0,0,0, 0.4)` }}
            />
          )}

          <div className='relative z-1 min-w-0 sm:ml-2 sm:mt-12'>
            {type && (
              <div className='text-sm font-medium my-1 drop-shadow-md'>
                {type}
              </div>
            )}
            {verfied && (
              <div className='mb-2 flex'>
                <div className='absolute mt-2 ml-1 bg-white w-5 h-3' />
                <div className='relative'>
                  <MdVerified size={30} color='#3d91f4' />
                </div>
                <h1 className='ml-2 text-sm mt-[5px]'>Verified Artist</h1>
              </div>
            )}

            {name && (
              <div className='flex break-words text-3xl font-extrabold drop-shadow-2xl sm:text-5xl lg:text-6xl'>
                {trimTextToLetters(name, 16)}
              </div>
            )}
            <div className='flex my-5'>
              {artistName && (
                <div className='text-sm font-bold drop-shadow-xl ml-1 cursor-pointer'>
                  {trimTextToLetters(artistName, 40)}
                </div>
              )}
              {year && (
                <div className='ml-1cd  text-sm font-medium drop-shadow-xl ml-1'>
                  {' '}
                  &#128900; {year}
                </div>
              )}
              {time && (
                <div className='ml-1 text-sm font-medium'>
                  {' '}
                  &#128900; {time}
                </div>
              )}
              {songCount && (
                <div className='ml-1 text-sm font-medium'>
                  {' '}
                  &#128900; {songCount} Songs
                </div>
              )}
              {followerCount && (
                <div className='ml-1 text-md font-medium'>
                  {followerCount?.toLocaleString()} monthly listeners
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Header
