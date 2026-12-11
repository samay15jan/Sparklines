import styled from 'styled-components'
import tw from 'twin.macro'
import { useNavigate } from 'react-router-dom'

const Container = styled.div`
  ${tw`flex w-full min-w-0 gap-3 overflow-x-auto rounded-xl p-3 sm:gap-4 sm:p-5`}
`
const Heading = styled.div`
  ${tw`text-lg font-bold max-w-52`}
`
const SubHeading = styled.div`
  ${tw`text-sm font-bold opacity-50 max-w-52`}
`
const Image = styled.img`
  ${tw`aspect-square w-full rounded-xl object-cover`}
`

const Albums = ({ data }) => {
  const navigate = useNavigate()

  function handleMenu(id) {
    navigate(`/dashboard/album/${id}`)
  }

  return (
    <Container>
      {data &&
        data?.map((album, index) => (
          <div
            key={album?.id || `${album?.title || 'album'}-${index}`}
            id={album?.id}
            className='w-36 shrink-0 p-2 sm:w-48 lg:w-52'
            onMouseDown={() => handleMenu(album?.id)}
          >
            <Image
              src={
                album?.image?.[2]?.link ||
                'https://www.jiosaavn.com/_i/3.0/artist-default-music.png'
              }
              alt={album?.title + "'s Image"}
            />
            <div className='grid grid-cols-1'>
              <Heading>{album?.title}</Heading>
              <SubHeading>{album?.description}</SubHeading>
            </div>
          </div>
        ))}
    </Container>
  )
}

export default Albums
