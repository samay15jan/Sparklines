import styled from 'styled-components'
import tw from 'twin.macro'
import { useNavigate } from 'react-router-dom'

const Container = styled.div`
  ${tw`flex w-full min-w-0 gap-3 overflow-x-auto rounded-xl p-3 sm:gap-4 sm:p-5`}
`
const Heading = styled.div`
  ${tw`text-lg font-bold max-w-52`}
`
const Image = styled.img`
  ${tw`aspect-square w-full rounded-xl object-cover`}
`

const Playlists = ({ data }) => {
  const navigate = useNavigate()

  function handleMenu(id) {
    navigate(`/dashboard/playlist/${id}`)
  }

  return (
    <Container>
      {data &&
        data?.map((playlist, index) => (
          <div
            key={playlist?.id || `${playlist?.title || 'playlist'}-${index}`}
            id={playlist?.id}
            className='w-36 shrink-0 p-2 sm:w-48 lg:w-52'
            onClick={() => handleMenu(playlist?.id)}
          >
            <Image
              src={
                playlist?.image?.[2]?.link ||
                'https://www.jiosaavn.com/_i/3.0/artist-default-music.png'
              }
              alt={playlist?.title + "'s Image"}
            />
            <div className='grid grid-cols-1'>
              <Heading>{playlist?.title}</Heading>
            </div>
          </div>
        ))}
    </Container>
  )
}

export default Playlists
