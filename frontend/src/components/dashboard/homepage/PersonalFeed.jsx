import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaCirclePlay } from 'react-icons/fa6'
import {
  songDetails,
  recommendedSongs,
  artistAlbums,
  artistDetails,
  homepageData,
} from '../../../api/apiMethods'
import { updateOptions } from '../../../api/user'
import useRQGlobalState from '../../../utils/useRQGlobalState'
import queryClient from '../../../utils/queryClient'

const FALLBACK = 'https://www.jiosaavn.com/_i/3.0/artist-default-music.png'

// key = cache/localStorage name used by the rest of the app
const LISTS = [
  { key: 'recentlyPlayed', endpoint: 'updateRecentlyPlayed' },
  { key: 'liked', endpoint: 'updateLikedMusic' },
  { key: 'following', endpoint: 'updateFollowing' },
  { key: 'customPlaylists', endpoint: 'managePlaylists' },
]

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// the 'get' action changes nothing, the server just returns the current list
async function fetchList({ key, endpoint }) {
  try {
    const response = await updateOptions({}, 'get', `/api/user/${endpoint}`)
    if (!Array.isArray(response?.data)) return []
    queryClient.setQueryData([key], response.data)
    localStorage.setItem(key, JSON.stringify(response.data))
    return response.data
  } catch (error) {
    console.error(`Could not load ${key}:`, error)
    return []
  }
}

// related songs, from the same source the queue uses
async function related(songs) {
  const responses = await Promise.all(
    songs.map((song) => recommendedSongs(song.id).catch(() => null))
  )
  const seen = new Set()
  return responses
    .flatMap((response) => response?.data || [])
    .filter((song) => !seen.has(song.id) && seen.add(song.id))
}

async function fetchBecause(recent) {
  const seed = shuffle(recent.slice(0, 5))[0]
  if (!seed) return null
  const heard = new Set(recent.map((song) => song.id))
  const songs = (await related([seed])).filter((song) => !heard.has(song.id))
  return { name: seed.name, songs: shuffle(songs).slice(0, 15) }
}

// liked + related songs, kept the same for the whole day
async function fetchDailyMix(recent, liked) {
  const key = `dailyMix:${localStorage.getItem('userId')}`
  const today = new Date().toDateString()
  const saved = JSON.parse(localStorage.getItem(key) || 'null')
  if (saved?.date === today) return saved.ids

  const base = [...shuffle(liked).slice(0, 10)]
  const seeds = shuffle(recent.length ? recent : liked).slice(0, 3)
  const extra = shuffle(await related(seeds)).slice(0, 20)
  const ids = shuffle([...new Set([...base, ...extra].map((song) => song.id))])
  if (ids.length) {
    localStorage.setItem(key, JSON.stringify({ date: today, ids }))
  }
  return ids
}

// latest albums from the artists you follow
async function fetchReleases(following) {
  const responses = await Promise.all(
    shuffle(following)
      .slice(0, 5)
      .map((artist) =>
        artistAlbums(artist.id, 1, 'latest', 'desc').catch(() => null)
      )
  )
  const seen = new Set()
  return responses
    .flatMap((response) => response?.data?.results?.slice(0, 3) || [])
    .filter((album) => !seen.has(album.id) && seen.add(album.id))
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0))
}

// artists that show up more than once in recently played
async function fetchTopArtists(recent) {
  const plays = {}
  recent.forEach(({ artistId }) => {
    if (artistId) plays[artistId] = (plays[artistId] || 0) + 1
  })
  const ids = Object.keys(plays)
    .filter((id) => plays[id] > 1)
    .sort((a, b) => plays[b] - plays[a])
    .slice(0, 6)
  const responses = await Promise.all(
    ids.map((id) => artistDetails(id).catch(() => null))
  )
  return responses.map((response) => response?.data).filter(Boolean)
}

// only useful with 2+ languages: with one, Trending already covers it
async function fetchLanguages() {
  const languages = (localStorage.getItem('languages') || '')
    .split(',')
    .filter(Boolean)
  if (languages.length < 2) return []
  const rows = await Promise.all(
    languages.slice(0, 3).map(async (language) => {
      const response = await homepageData(language).catch(() => null)
      return { language, songs: response?.data?.trending?.songs || [] }
    })
  )
  return rows.filter((row) => row.songs.length)
}

function recentAlbums(recent) {
  const seen = new Set()
  return recent
    .filter((s) => s.albumId && !seen.has(s.albumId) && seen.add(s.albumId))
    .slice(0, 15)
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// saved songs have a plain image link, API songs have a list of sizes
const toCard = (song) => ({
  id: song.id,
  name: song.name,
  image: Array.isArray(song.image) ? song.image[1]?.link : song.image,
  subtitle:
    song.artist ||
    (Array.isArray(song.primaryArtists)
      ? song.primaryArtists.map((artist) => artist.name).join(', ')
      : song.primaryArtists),
})

const Row = ({ heading, children }) => (
  <section>
    <div className='mt-5 text-2xl font-bold'>{heading}</div>
    <div className='p-2 flex overflow-x-auto text-sm font-bold'>{children}</div>
  </section>
)

const Card = ({ image, name, subtitle, round, onOpen, onPlay }) => (
  <div
    className='group shrink-0 w-48 p-5 rounded-xl cursor-pointer transition-colors hover:bg-[#2a2a2a]'
    onClick={onOpen}
  >
    <div className='relative'>
      <img
        className={`w-full aspect-square object-cover ${round ? 'rounded-full' : 'rounded-xl'}`}
        src={image || FALLBACK}
        alt=''
      />
      {onPlay && (
        <button
          type='button'
          aria-label={`Play ${name}`}
          className='absolute bottom-2 right-3 hidden group-hover:block bg-black rounded-full hover:scale-110 transition'
          onClick={(e) => {
            e.stopPropagation()
            onPlay()
          }}
        >
          <FaCirclePlay size={40} color='#1ed760' />
        </button>
      )}
    </div>
    <div className={`pt-2 truncate ${round ? 'text-center' : ''}`}>{name}</div>
    {subtitle && <div className='truncate opacity-50'>{subtitle}</div>}
  </div>
)

const Tile = ({ image, name, onClick }) => (
  <button
    type='button'
    onClick={onClick}
    className='flex items-center gap-3 min-w-0 rounded-md overflow-hidden text-left text-sm font-bold bg-white/10 hover:bg-white/20 transition-colors'
  >
    <img className='w-14 h-14 object-cover' src={image || FALLBACK} alt='' />
    <span className='truncate pr-2'>{name}</span>
  </button>
)

const LIKED_COVER =
  'https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/wgp6vslfpkovzcivmegp?_a=BAMAGSRg0'
const MIX_COVER =
  'https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/gkgkol3qvikb8byg2x6x?_a=BAMAGSRg0'

const PersonalFeed = () => {
  const navigate = useNavigate()
  const [, setQueue] = useRQGlobalState('playbackQueue', null)
  const [lists, setLists] = useState({})
  const [extra, setExtra] = useState({})

  useEffect(() => {
    let active = true
    async function load() {
      const [recent, liked, following, playlists] = await Promise.all(
        LISTS.map(fetchList)
      )
      if (!active) return
      // shuffled once per visit, so cards don't jump around while playing
      setLists({
        recent: shuffle(recent).slice(0, 15),
        liked: shuffle(liked).slice(0, 15),
        following,
        playlists,
        albums: recentAlbums(recent),
        quick: recent.slice(0, 4),
        hasLiked: liked.length > 0,
      })
      // each section appears as soon as its own request finishes
      const add = (key, request) =>
        request
          .then(
            (value) => active && setExtra((prev) => ({ ...prev, [key]: value }))
          )
          .catch((error) => console.error(`Could not load ${key}:`, error))
      add('because', fetchBecause(recent))
      add('mix', fetchDailyMix(recent, liked))
      add('releases', fetchReleases(following))
      add('topArtists', fetchTopArtists(recent))
      add('languages', fetchLanguages())
    }
    load()
    return () => {
      active = false
    }
  }, [])

  async function play(ids) {
    if (!ids) return
    const response = await songDetails(ids)
    if (response?.data) setQueue(response.data)
  }

  const songRow = (heading, songs) =>
    songs?.length > 0 && (
      <Row heading={heading}>
        {songs.map(toCard).map((song) => (
          <Card
            key={song.id}
            {...song}
            onOpen={() => navigate(`/dashboard/track/${song.id}`)}
            onPlay={() => play(song.id)}
          />
        ))}
      </Row>
    )

  const albumRow = (heading, albums) =>
    albums?.length > 0 && (
      <Row heading={heading}>
        {albums.map((album) => (
          <Card
            key={album.id}
            {...album}
            onOpen={() => navigate(`/dashboard/album/${album.id}`)}
          />
        ))}
      </Row>
    )

  return (
    <>
      <h1 className='mt-6 text-3xl font-bold'>
        {greeting()}, {localStorage.getItem('username') || 'there'}
      </h1>
      <div className='mt-4 grid grid-cols-2 xl:grid-cols-3 gap-2'>
        {extra.mix?.length > 0 && (
          <Tile
            name='Play your Daily Mix'
            image={MIX_COVER}
            onClick={() => play(extra.mix.join(','))}
          />
        )}
        {lists.hasLiked && (
          <Tile
            name='Liked Songs'
            image={LIKED_COVER}
            onClick={() => navigate('/dashboard/liked')}
          />
        )}
        {lists.quick?.map((song) => (
          <Tile
            key={song.id}
            name={song.name}
            image={song.image}
            onClick={() => play(song.id)}
          />
        ))}
      </div>
      {songRow('Jump back into', lists.recent)}
      {extra.topArtists?.length > 0 && (
        <Row heading='Your top artists'>
          {extra.topArtists.map((artist) => (
            <Card
              key={artist.id}
              round
              name={artist.name}
              image={artist.image?.[1]?.link}
              onOpen={() => navigate(`/dashboard/artist/${artist.id}`)}
            />
          ))}
        </Row>
      )}
      {extra.because &&
        songRow(
          `Because you listened to ${extra.because.name}`,
          extra.because.songs
        )}
      {songRow('Your liked songs', lists.liked)}
      {albumRow(
        'New from artists you follow',
        extra.releases?.map((album) => ({
          id: album.id,
          name: album.name,
          image: album.image?.[1]?.link,
          subtitle: album.year,
        }))
      )}
      {lists.following?.length > 0 && (
        <Row heading='Artists you follow'>
          {lists.following.map((artist) => (
            <Card
              key={artist.id}
              round
              name={artist.name}
              image={artist.image}
              onOpen={() => navigate(`/dashboard/artist/${artist.id}`)}
            />
          ))}
        </Row>
      )}
      {lists.playlists?.length > 0 && (
        <Row heading='Your playlists'>
          {lists.playlists.map((playlist) => (
            <Card
              key={playlist._id || playlist.name}
              name={playlist.name}
              image={playlist.image}
              subtitle={`${playlist.songs?.length || 0} Songs`}
              onOpen={() => navigate('/dashboard/playlists')}
              onPlay={
                playlist.songs?.length
                  ? () => play(playlist.songs.map((song) => song.id).join(','))
                  : undefined
              }
            />
          ))}
        </Row>
      )}
      {albumRow(
        'Albums you played from',
        lists.albums?.map((song) => ({
          id: song.albumId,
          name: song.album,
          image: song.image,
          subtitle: song.artist,
        }))
      )}
      {extra.languages?.map((row) => (
        <div key={row.language}>
          {songRow(`Trending in ${row.language}`, row.songs.slice(0, 15))}
        </div>
      ))}
    </>
  )
}

export default PersonalFeed
