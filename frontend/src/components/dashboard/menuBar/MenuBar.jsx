import { useEffect, useState } from 'react'
import { MdHome, MdOutlineHome } from 'react-icons/md'
import { RiSearchFill, RiSearchLine } from 'react-icons/ri'
import { LuLibrary } from 'react-icons/lu'
import { useLocation, Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'

const MenuBar = () => {
  const [menu, changeMenu] = useState('home')
  const location = useLocation()
  const currentPath = location.pathname
  let { query } = useParams()

  //based on location
  useEffect(() => {
    if (currentPath === '/dashboard') {
      changeMenu('home')
    }
    if (currentPath === '/dashboard/search') {
      changeMenu('search')
    }
    if (query && currentPath === `/dashboard/search/${query}`) {
      changeMenu('search')
    }
  }, [currentPath, query])

  // Manual user Interation
  function handleMenu1() {
    if (menu === 'home') {
      changeMenu('search')
    }
  }

  function handleMenu2() {
    if (menu === 'search') {
      changeMenu('home')
    }
  }

  const isHome = menu === 'home'
  const isSearch = menu === 'search'

  return (
    <>
      <div className='hidden lg:m-2 lg:mr-1 lg:flex lg:flex-col'>
        <div className='mb-2 block rounded-lg bg-[#0f0f0f] p-5'>
          {menu === 'home' && (
            <div className='block'>
              <Link to='/dashboard'>
                <MdHome size={30} onClick={handleMenu2} />
              </Link>
              <Link to='/dashboard/search'>
                <RiSearchLine
                  size={28}
                  className='opacity-70 lg:mt-5'
                  onClick={handleMenu1}
                />
              </Link>
            </div>
          )}
          {menu === 'search' && (
            <div className='block'>
              <Link to='/dashboard'>
                <MdOutlineHome
                  size={30}
                  className='opacity-70 lg:mb-5'
                  onClick={handleMenu2}
                />
              </Link>
              <Link
                to='/dashboard/search'
                aria-label='Search'
                className='mt-5 block'
              >
                <RiSearchFill size={28} onClick={handleMenu1} />
              </Link>
            </div>
          )}
        </div>
        <div className='grow overflow-y-auto rounded-lg bg-[#0f0f0f] py-5'>
          <LuLibrary size={30} className='opacity-70 mb-5 ml-5' />
          <Link to='/dashboard/liked'>
            <div className='w-10 mb-4 mx-4' onClick={handleMenu1}>
              <img
                className='rounded-lg'
                src='https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/wgp6vslfpkovzcivmegp?_a=BAMAGSRg0'
                alt=''
              />
            </div>
          </Link>
          <Link to='/dashboard/playlists'>
            <div className='w-10 mb-2 mx-4' onClick={handleMenu1}>
              <img
                className='rounded-lg'
                src='https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/gkgkol3qvikb8byg2x6x?_a=BAMAGSRg0'
                alt=''
              />
            </div>
          </Link>
        </div>
      </div>

      <nav
        className='fixed left-1/2 z-50 -translate-x-1/2 lg:hidden'
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
        aria-label='Mobile navigation'
      >
        <div className='relative flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl backdrop-saturate-150'>
          {[
            {
              id: 'home',
              to: '/dashboard',
              label: 'Home',
              on: isHome,
              Active: MdHome,
              Idle: MdOutlineHome,
              size: 26,
              fn: handleMenu2,
            },
            {
              id: 'search',
              to: '/dashboard/search',
              label: 'Search',
              on: isSearch,
              Active: RiSearchFill,
              Idle: RiSearchLine,
              size: 24,
              fn: handleMenu1,
            },
          ].map(({ id, to, label, on, Active, Idle, size, fn }) => (
            <Link
              key={id}
              to={to}
              aria-label={label}
              aria-current={on ? 'page' : undefined}
              onClick={fn}
              className='relative flex h-11 w-14 items-center justify-center rounded-full'
            >
              {on && (
                <motion.span
                  layoutId='mobile-pill-active'
                  className='absolute inset-0 rounded-full bg-white/20'
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span
                className={`relative ${on ? 'text-white' : 'text-white/60'}`}
              >
                {on ? <Active size={size} /> : <Idle size={size} />}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}

export default MenuBar
