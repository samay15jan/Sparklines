import { FaHistory } from 'react-icons/fa'
import { FaGithub } from 'react-icons/fa6'
import { useNavigate } from 'react-router-dom'
import Buttons from './Buttons'
import UserProfile from './profile/UserProfile'

const pillButton =
  'flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white active:scale-95'

const Header = () => {
  const navigate = useNavigate()

  return (
    <div className='pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-3 pt-3 lg:px-5 lg:pt-5'>
      <div className='pointer-events-auto flex gap-2'>
        <Buttons name='backward' />
        <Buttons name='forward' />
      </div>

      {/* small glass pill, same language as the bottom nav */}
      <div className='pointer-events-auto relative flex items-center gap-0.5 rounded-full border border-white/15 bg-white/10 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-2xl backdrop-saturate-150'>
        <a
          href='https://github.com/samay15jan/sparklines'
          rel='noreferrer'
          target='_blank'
          aria-label='GitHub'
          className={pillButton}
        >
          <FaGithub size={16} />
        </a>
        <button
          type='button'
          aria-label='Listening history'
          className={pillButton}
          onClick={() => navigate('/dashboard/recently-played')}
        >
          <FaHistory size={15} />
        </button>
        <UserProfile />
      </div>
    </div>
  )
}

export default Header
