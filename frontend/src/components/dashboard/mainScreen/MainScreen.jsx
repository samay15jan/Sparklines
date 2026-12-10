import { lazy } from 'react'
import Header from '../header/Header'
const Homepage = lazy(() => import('../homepage/Homepage'))
const Search = lazy(() => import('../searchMenu/Search'))
const Playlist = lazy(() => import('../routeTypes/Playlist'))
const Track = lazy(() => import('../routeTypes/Track'))
const Album = lazy(() => import('../routeTypes/Album'))
const Artist = lazy(() => import('../routeTypes/Artist'))
const RecentlyPlayed = lazy(() => import('../routeTypes/RecentlyPlayed'))
const Discography = lazy(() => import('../routeTypes/components/Discography'))
const LikedSongs = lazy(() => import('../routeTypes/LikedSongs'))
const Playlists = lazy(() => import('../routeTypes/Playlists'))

const MainScreen = ({ showMenu }) => {
  return (
    <div className='relative m-2 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain rounded-2xl bg-[#0f0f0f] lg:col-span-8 lg:mx-1 lg:rounded-lg'>
      {/* zero-height sticky anchor: the header floats over the page as it scrolls */}
      <div className='sticky top-0 z-40 h-0'>
        <Header />
      </div>
      {showMenu === 'search' && <Search />}
      {showMenu === 'home' && <Homepage />}
      {showMenu === 'playlist' && <Playlist />}
      {showMenu === 'track' && <Track />}
      {showMenu === 'album' && <Album />}
      {showMenu === 'artist' && <Artist />}
      {showMenu === 'artist-discography' && <Discography />}
      {showMenu === 'recently-played' && <RecentlyPlayed />}
      {showMenu === 'liked' && <LikedSongs />}
      {showMenu === 'playlists' && <Playlists />}
      {/* room for the floating player + nav pill on mobile */}
      <div className='h-44 shrink-0 lg:hidden' />
    </div>
  )
}

export default MainScreen
