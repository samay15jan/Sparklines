import Carousel from '../../homepage/Carousel'
import Skeleton from '../../homepage/Skeleton'
import { useNavigate, useParams } from 'react-router-dom'

const RelatedContent = ({ relatedSongs, heading, artistName }) => {
  const navigate = useNavigate()
  const { id } = useParams()

  return (
    <div className='mx-4 my-8 min-w-0 sm:mx-5 sm:my-10'>
      <div className='mt-5 flex flex-wrap items-center justify-between gap-2'>
        <h1 className='text-xl font-bold sm:text-2xl'>
          {heading ? heading : 'More from ' + artistName || 'this artist'}
        </h1>
        <h1
          className='mt-2 shrink-0 cursor-pointer text-sm font-bold opacity-50 hover:opacity-60 hover:underline'
          onClick={() => navigate(`/dashboard/artist/${id}/discography`)}
        >
          See discography
        </h1>
      </div>
      {
        relatedSongs && (
          <Carousel
            CarouselData={relatedSongs}
            isArtistPage={true}
            typeId='3'
          />
        )
        // <>
        //   <h1 className='w-36 h-5 rounded-md bg-white animate-pulse opacity-20 mt-5 text-2xl font-bold'></h1>
        //   <Skeleton />
        // </>
      }
    </div>
  )
}

export default RelatedContent
