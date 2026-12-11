import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import userData from '../../../../utils/userData'
import Menu from './Menu'

const DEFAULT_PIC =
  'https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/v1710355835/default/bzcj4ipftbmo48v30din.png'

const UserProfile = () => {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const userdata = userData()
  const navigate = useNavigate()

  // click outside / Escape closes the panel
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function handleLogout() {
    const userId = localStorage.getItem('userId')
    if (userId && localStorage.getItem('languages')) {
      localStorage.setItem('languagesAccountId', userId)
      localStorage.setItem(
        `languages:${userId}`,
        localStorage.getItem('languages')
      )
    }
    localStorage.clear();
    sessionStorage.clear();
    navigate('/')
  }

  return (
    <div ref={rootRef}>
      <button
        type='button'
        aria-label='Open profile'
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95 ${
          open ? 'ring-2 ring-white/70' : 'hover:ring-2 hover:ring-white/30'
        }`}
      >
        <img
          src={userdata.profilePic || DEFAULT_PIC}
          alt=''
          className='h-7 w-7 rounded-full object-cover'
        />
      </button>

      {/* anchored to the header pill, not to this wrapper */}
      <AnimatePresence>
        {open && (
          <Menu
            userdata={userdata}
            handleLogout={handleLogout}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default UserProfile
