import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaCirclePlay } from 'react-icons/fa6'
import { songDetails, recommendedSongs } from '../../../api/apiMethods'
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

// related songs (same source the queue uses) for a few recent songs
async function fetchRecommendations(recent) {
  const seeds = shuffle(recent.slice(0, 10)).slice(0, 3)
  const responses = await Promise.all(
    seeds.map((song) => recommendedSongs(song.id).catch(() => null))
  )
  const seen = new Set(recent.map((song) => song.id))
  const songs = responses
    .flatMap((response) => response?.data || [])
    .filter((song) => !seen.has(song.id) && seen.add(song.id))
  return shuffle(songs).slice(0, 15)
}

// saved songs have a plain image link, API songs have a list of sizes
const toCard = (song) => ({
  id: song.id,
  name: song.name,
  image: Array.isArray(song.image) ? song.image[1]?.link : song.image,
  subtitle: song.artist || song.primaryArtists,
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

const PersonalFeed = () => {
  const navigate = useNavigate()
  const [, setQueue] = useRQGlobalState('playbackQueue', null)
  const [lists, setLists] = useState({})
  const [recommended, setRecommended] = useState([])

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
      })
      const songs = await fetchRecommendations(recent)
      if (active) setRecommended(songs)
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

  return (
    <>
      {songRow('Recommended for you', recommended)}
      {songRow('Your liked songs', lists.liked)}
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
      {songRow('Jump back into', lists.recent)}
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
    </>
  )
}

export default PersonalFeed
