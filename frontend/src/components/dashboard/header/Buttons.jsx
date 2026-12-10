import { useNavigate, useLocation } from 'react-router-dom'
import { IoIosArrowForward, IoIosArrowBack } from 'react-icons/io'

const Buttons = ({ name }) => {
  const navigate = useNavigate()
  const location = useLocation()

  function handleNav() {
    if (name === 'forward') {
      navigate(1)
    } else {
      if (location.pathname.startsWith('/dashboard')) {
        if (location.pathname !== '/dashboard') {
          navigate(-1)
        }
      } else {
        navigate('/dashboard')
      }
    }
  }

  const Icon = name === 'forward' ? IoIosArrowForward : IoIosArrowBack

  return (
    <button
      type='button'
      aria-label={name === 'forward' ? 'Go forward' : 'Go back'}
      onClick={handleNav}
      className='flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition hover:bg-white/20 active:scale-95'
    >
      <Icon size={18} />
    </button>
  )
}

export default Buttons
