import { lazy, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  MdEdit,
  MdLogout,
  MdArrowBackIosNew,
  MdChevronRight,
  MdMusicNote,
} from 'react-icons/md'
import { songDetails } from '../../../../api/apiMethods'
import useRQGlobalState from '../../../../utils/useRQGlobalState'
const Profile = lazy(() => import('../../../authentication/Profile'))

const DEFAULT_PIC =
  'https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/v1710355835/default/bzcj4ipftbmo48v30din.png'

const readLocal = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const asList = (value) => (Array.isArray(value) ? value : [])

const Row = ({ image, round, title, subtitle, onClick }) => (
  <button
    type='button'
    onClick={onClick}
    className='flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/10 active:bg-white/15'
  >
    {image ? (
      <img
        src={image}
        alt=''
        className={`h-10 w-10 shrink-0 object-cover ${
          round ? 'rounded-full' : 'rounded-lg'
        }`}
      />
    ) : (
      <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10'>
        <MdMusicNote size={18} className='opacity-60' />
      </div>
    )}
    <div className='min-w-0 flex-1'>
      <div className='truncate text-sm font-semibold'>{title}</div>
      {subtitle && (
        <div className='truncate text-xs opacity-60'>{subtitle}</div>
      )}
    </div>
  </button>
)

const Empty = ({ children }) => (
  <div className='px-4 py-8 text-center text-xs opacity-50'>{children}</div>
)

const Menu = ({ userdata, handleLogout, onClose }) => {
  const navigate = useNavigate()
  const [view, setView] = useState('default')
  const [tab, setTab] = useState('liked')
  const [liked] = useRQGlobalState('liked', readLocal('liked'))
  const [following] = useRQGlobalState('following', readLocal('following'))
  const [playlists] = useRQGlobalState(
    'customPlaylists',
    readLocal('customPlaylists')
  )
  const [, setQueue] = useRQGlobalState('playbackQueue', null)

  const likedList = asList(liked?.data)
  const followingList = asList(following?.data)
  const playlistList = asList(playlists?.data)

  const tabs = [
    { id: 'liked', label: 'Liked', count: likedList.length },
    { id: 'following', label: 'Following', count: followingList.length },
    { id: 'playlists', label: 'Playlists', count: playlistList.length },
  ]

  const languages = userdata.languages
    ?.split(',')
    ?.map((language) => language.trim())
    ?.filter(Boolean)

  function go(path) {
    navigate(path)
    onClose()
  }

  async function playSong(id) {
    try {
      const { data } = await songDetails(id)
      setQueue(data)
      onClose()
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <motion.div
      className='absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-3xl border border-white/15 text-white shadow-[0_16px_48px_rgba(0,0,0,0.6)] backdrop-blur-2xl bg-[#0e0e0e]/95 backdrop-saturate-150'
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
      style={{ transformOrigin: 'top right' }}
    >
      {view === 'profile' && (
        <div className='p-4'>
          <button
            type='button'
            onClick={() => setView('default')}
            className='mb-3 flex items-center gap-1.5 text-xs font-semibold opacity-70 transition hover:opacity-100'
          >
            <MdArrowBackIosNew size={12} />
            Back
          </button>
          <Profile
            data={userdata}
            onNext={() => setView('default')}
            alreadyLoggedIn='true'
          />
        </div>
      )}

      {view === 'default' && (
        <>
          {/* identity */}
          <div className='flex items-center gap-3 p-4 pb-3'>
            <button
              type='button'
              aria-label='Edit profile'
              onClick={() => setView('profile')}
              className='shrink-0 rounded-full transition active:scale-95'
            >
              <img
                src={userdata.profilePic || DEFAULT_PIC}
                alt=''
                className='h-12 w-12 rounded-full object-cover ring-2 ring-white/20'
              />
            </button>
            <div className='min-w-0 flex-1'>
              <div className='truncate text-base font-bold'>
                {userdata.username}
              </div>
              <div className='truncate text-xs opacity-60'>
                {userdata.email}
              </div>
            </div>
            <button
              type='button'
              onClick={() => setView('profile')}
              className='flex h-8 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 text-xs font-semibold transition hover:bg-white/20 active:scale-95'
            >
              <MdEdit size={13} />
              Edit
            </button>
          </div>

          {languages?.length > 0 && (
            <div className='flex flex-wrap gap-1.5 px-4 pb-3'>
              {languages.map((language) => (
                <span
                  key={language}
                  className='rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium capitalize opacity-80'
                >
                  {language}
                </span>
              ))}
            </div>
          )}

          {/* segmented control: same sliding-capsule idea as the bottom pill */}
          <div className='px-4 pb-2'>
            <div className='flex rounded-full border border-white/10 bg-black/30 p-1'>
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type='button'
                  onClick={() => setTab(item.id)}
                  className='relative flex h-8 flex-1 items-center justify-center gap-1 rounded-full text-xs font-semibold'
                >
                  {tab === item.id && (
                    <motion.span
                      layoutId='profile-tab'
                      className='absolute inset-0 rounded-full bg-white/20'
                      transition={{
                        type: 'spring',
                        stiffness: 500,
                        damping: 35,
                      }}
                    />
                  )}
                  <span
                    className={`relative ${
                      tab === item.id ? 'text-white' : 'text-white/60'
                    }`}
                  >
                    {item.label}
                    <span className='ml-1 opacity-60'>{item.count}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* list */}
          <div className='max-h-60 overflow-y-auto overscroll-contain px-2 pb-1'>
            {tab === 'liked' &&
              (likedList.length ? (
                likedList.map((song) => (
                  <Row
                    key={song.id}
                    image={song.image}
                    title={song.name}
                    subtitle={song.artist}
                    onClick={() => playSong(song.id)}
                  />
                ))
              ) : (
                <Empty>Songs you like will show up here.</Empty>
              ))}

            {tab === 'following' &&
              (followingList.length ? (
                followingList.map((artist) => (
                  <Row
                    key={artist.id}
                    round
                    image={artist.image}
                    title={artist.name}
                    subtitle='Artist'
                    onClick={() => go(`/dashboard/artist/${artist.id}`)}
                  />
                ))
              ) : (
                <Empty>Artists you follow will show up here.</Empty>
              ))}

            {tab === 'playlists' &&
              (playlistList.length ? (
                playlistList.map((playlist) => (
                  <Row
                    key={playlist._id || playlist.name}
                    image={playlist.image || playlist.songs?.[0]?.image}
                    title={playlist.name}
                    subtitle={`${playlist.songs?.length || 0} songs`}
                    onClick={() => go('/dashboard/playlists')}
                  />
                ))
              ) : (
                <Empty>Playlists you create will show up here.</Empty>
              ))}
          </div>

          {(tab === 'liked' || tab === 'playlists') && (
            <button
              type='button'
              onClick={() =>
                go(
                  tab === 'liked' ? '/dashboard/liked' : '/dashboard/playlists'
                )
              }
              className='mx-4 mb-2 mt-1 flex w-[calc(100%-2rem)] items-center justify-between rounded-full px-3 py-1.5 text-xs font-semibold opacity-70 transition hover:bg-white/10 hover:opacity-100'
            >
              {tab === 'liked' ? 'Open liked songs' : 'Open playlists'}
              <MdChevronRight size={18} />
            </button>
          )}

          <div className='border-t border-white/10 p-2'>
            <button
              type='button'
              onClick={() => go('/developer/api')}
              className='flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold transition hover:bg-white/10'
            >
              Developer Area
              <MdChevronRight size={18} />
            </button>
            <button
              type='button'
              onClick={handleLogout}
              className='flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10'
            >
              <MdLogout size={18} />
              Log out
            </button>
          </div>
        </>
      )}
    </motion.div>
  )
}

export default Menu
