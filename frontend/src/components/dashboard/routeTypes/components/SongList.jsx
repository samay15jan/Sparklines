import { lazy } from 'react'
import { FaRegClock } from 'react-icons/fa6'
const Song = lazy(() => import('./Song'))

const SongList = ({
  id,
  songs,
  name,
  artistName,
  time,
  releaseDate,
  copyright,
  explicit,
  type,
  menu,
}) => {
  return (
    <div className={menu === 'search' ? 'mt-6 sm:mt-10' : 'mt-14 sm:mt-28'}>
      {type != 'artist' && (
        <>
          <div
            className={
              menu === 'search'
                ? 'mx-3 flex justify-between text-sm opacity-80 sm:mx-5'
                : 'mx-3 flex justify-between text-sm opacity-80 sm:ml-12 sm:mr-20'
            }
          >
            <div className='flex gap-6'>
              <i>#</i>
              <h1>Title</h1>
            </div>
            {(menu === 'search' || menu === 'liked') &&
              type !== 'discography' && (
                <div className='hidden sm:block sm:ml-10 md:ml-20'>
                  <h1>Album</h1>
                </div>
              )}
            {type != 'discography' && (
              <h1 className={menu === 'search' && 'mr-7'}>
                <FaRegClock size={15} />
              </h1>
            )}
          </div>
          <hr
            className={
              menu === 'search'
                ? 'my-2 opacity-20'
                : 'mx-3 my-2 opacity-20 sm:mx-8 sm:mr-16'
            }
          />
        </>
      )}
      {songs ? (
        <div>
          {type === 'artist' && (
            <h1 className='ml-5 mb-5 font-bold text-2xl'>Popular</h1>
          )}
          {songs &&
            songs.map((songData, index) => (
              <div key={songData?.id || `${songData?.name || 'song'}-${index}`}>
                <Song
                  menu={menu}
                  songData={songData}
                  index={index}
                  type={type}
                />
              </div>
            ))}
          {releaseDate ||
            (copyright && (
              <div className='mt-10 ml-5'>
                {releaseDate && (
                  <div className='text-sm font-medium opacity-80'>
                    {releaseDate || ''}
                  </div>
                )}
                {copyright && (
                  <div className='text-[10px] font-medium opacity-80'>
                    {copyright || ''}
                  </div>
                )}
                {copyright && (
                  <div className='text-[10px] font-medium opacity-80'>
                    {copyright || ''}
                  </div>
                )}
              </div>
            ))}
        </div>
      ) : (
        <div>
          <Song
            id={id}
            index={0}
            name={name}
            artistName={artistName}
            time={time}
            explicit={explicit}
          />
          <div className='mt-10 ml-5'>
            <div className='text-sm font-medium opacity-80'>
              {releaseDate || ''}
            </div>
            <div className='text-[10px] font-medium opacity-80'>
              {copyright || ''}
            </div>
            <div className='text-[10px] font-medium opacity-80'>
              {copyright || ''}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SongList
