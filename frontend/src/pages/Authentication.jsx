import { useState, lazy } from 'react'
import { useDocumentTitle } from '@uidotdev/usehooks'
import styled from 'styled-components'
import tw from 'twin.macro'
const AutoNavigate = lazy(() => import('../utils/AutoNavigate'))
const Auth = lazy(() => import('../components/authentication/Auth'))
const Profile = lazy(() => import('../components/authentication/Profile'))
const Languages = lazy(
  () => import('../components/authentication/firstLogin/Languages')
)
const Video = lazy(() => import('../components/authentication/Video'))

const Container = styled.div`
  ${tw`flex justify-center`}
`
const SubContainer = styled.div`
  ${tw`grid min-h-dvh w-full max-w-xl grid-cols-1 items-center justify-center px-5 py-10 md:w-2/3 md:px-0`}
`

// styles for the form when the dark theme is picked on the landing page
const darkStyles =
  'bg-[#0f0f0f] text-gray-100 [&_input]:!bg-neutral-900 [&_input]:!text-white [&_input]:!outline-neutral-700'

const Authentication = () => {
  const dark = localStorage.getItem('landing-theme') === 'dark'
  const [menu, setMenu] = useState('')
  const [userData, setUserData] = useState('')

  useDocumentTitle('Sparklines - Authentication')

  return (
    <div
      className={`grid min-h-dvh w-full grid-cols-1 lg:grid-cols-2 lg:overflow-hidden ${
        dark ? darkStyles : 'bg-white text-black'
      }`}
    >
      <AutoNavigate location='/dashboard' />
      <Container>
        <SubContainer>
          {menu != 'languages' ? (
            <>
              {' '}
              {userData != '' ? (
                <Profile data={userData} onNext={() => setMenu('languages')} />
              ) : (
                <Auth data={(data) => setUserData(data)} />
              )}
            </>
          ) : (
            <Languages />
          )}
        </SubContainer>
      </Container>
      <Video className='hidden lg:block' />
    </div>
  )
}

export default Authentication
