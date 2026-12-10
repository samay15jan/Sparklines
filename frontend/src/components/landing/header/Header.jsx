import { lazy, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaGithub, FaMoon, FaSun } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { useLenis } from 'lenis/react'
const LogoContainer = lazy(() => import('./LogoContainer'))
const MainLogo = lazy(() => import('./MainLogo'))

const Connect = () => {
  return (
    <div className='hidden lg:flex w-58 px-4 p-2 rounded-full text-sm border-2 border-black dark:border-white dark:bg-transparent gap-2 font-extrabold justify-center transition-colors bg-white hover:bg-black hover:text-white'>
      <div className='mt-2 mr-2'>LETS CONNECT</div>
      <a
        href='https://github.com/samay15jan/sparklines'
        target='_blank'
        rel='noopener noreferrer'
      >
        <div className='bg-black text-white p-1 bg-opacity-80 rounded-full transition-colors hover:bg-white hover:text-black'>
          <FaGithub size={25} />
        </div>
      </a>
      <a href='mailto:samay15jan@gmail.com'>
        <div className='bg-black text-white p-1 bg-opacity-80 rounded-full transition-colors hover:bg-white hover:text-black'>
          <MdEmail size={25} />
        </div>
      </a>
    </div>
  )
}

const ThemeButton = ({ dark, toggleTheme, className }) => (
  <button
    onClick={toggleTheme}
    aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    className={`items-center justify-center w-12 h-12 rounded-full border-2 border-black dark:border-white ${className}`}
  >
    {dark ? <FaSun size={18} /> : <FaMoon size={18} />}
  </button>
)

const Header = ({ dark, toggleTheme }) => {
  const navigate = useNavigate()
  const lenis = useLenis()
  const [open, setOpen] = useState(false)

  const goTo = (target) => {
    setOpen(false)
    lenis?.scrollTo(target === 0 ? 0 : document.querySelector(target))
  }
  const item =
    'block w-full text-left px-4 py-2 rounded-xl hover:bg-[#dad4f1] hover:text-black'
  return (
    <div className='ml-5 bg-white dark:bg-[#0f0f0f] p-2 grid grid-cols-2 lg:grid-cols-3'>
      <div className='hidden lg:flex relative ml-10 gap-4'>
        <LogoContainer text='AION' image='/icons/Logo.png' />
        <LogoContainer
          text='Menu'
          whiteBg='true'
          onClick={() => setOpen(!open)}
        />
        <ThemeButton
          dark={dark}
          toggleTheme={toggleTheme}
          className='flex self-center shrink-0'
        />
        {open && (
          <div
            onMouseLeave={() => setOpen(false)}
            className='absolute top-14 left-36 w-48 p-2 rounded-2xl shadow-xl font-bold bg-white dark:bg-neutral-900'
          >
            <button className={item} onClick={() => goTo(0)}>
              Home
            </button>
            <button className={item} onClick={() => goTo('#features')}>
              Features
            </button>
            <button className={item} onClick={() => goTo('#about')}>
              About
            </button>
            <a
              className={item}
              href='https://github.com/samay15jan/sparklines'
              target='_blank'
              rel='noreferrer'
            >
              GitHub
            </a>
          </div>
        )}
      </div>
      <ThemeButton
        dark={dark}
        toggleTheme={toggleTheme}
        className='flex lg:hidden fixed bottom-4 left-4 bg-white dark:bg-black'
      />
      <MainLogo text='Sparklines' />
      <div className='ml-5 flex justify-center gap-4'>
        <Connect />
        <LogoContainer
          text='Login'
          whiteBg='true'
          navigation={(location) => navigate(location)}
        />
      </div>
    </div>
  )
}

export default Header
