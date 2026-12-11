import { useState, lazy } from 'react'
import styled from 'styled-components'
import tw from 'twin.macro'
import { RotatingLines } from 'react-loader-spinner'
import { updateUsername, imageUploader } from '../../api/user.js'
import { motion } from 'framer-motion'
const SendButton = lazy(() => import('./SendButton'))

const Container = styled.div`
  ${tw`grid justify-center`}
`
const Heading = styled.div`
  ${tw`text-2xl mb-2 font-bold text-center`}
`
const Image = styled.img`
  ${tw`h-full object-cover cursor-pointer w-1/3 rounded-full`}
`
const Input = styled.input`
  ${tw`w-full text-lg p-2 my-2 h-12 rounded-md`}
  outline: 1px solid #ccced0;
  &:focus {
    outline: 2px solid grey;
  }
`

const Profile = ({ data, onNext, alreadyLoggedIn }) => {
  const [loading, setLoading] = useState('')
  const [profileError, setProfileError] = useState('')
  const imageUrl =
    data.profilePic ||
    'https://res.cloudinary.com/sparklines/image/upload/c_fill,h_500,w_500/v1710355835/default/bzcj4ipftbmo48v30din.png'
  const [name, setName] = useState(
    alreadyLoggedIn ? data.username || '' : ''
  )
  const [pic, setPic] = useState(imageUrl)
  const userId = data.userId
  const email = data.email

  const handleName = (event) => {
    setName(event.target.value)
  }

  const handleSkip = () => {
    onNext()
  }

  const handleNext = async () => {
    setProfileError('')
    try {
      const username = name.trim() || data.username || ''
      if (!username) {
        setProfileError('Enter a username or choose Skip to continue.')
        return
      }

      const response = await updateUsername({
        username,
        profilePic: pic,
        userId,
      })
      if (!response?.username) {
        setProfileError(
          response?.error || 'Your profile could not be saved. Please try again.'
        )
        return
      }

      setDataLocally(response)
      onNext()
    } catch (error) {
      console.log(error)
      setProfileError('Your profile could not be saved. Please try again.')
    }
  }

  const handleImageUploader = async (event) => {
    const file = event.target.files[0]
    try {
      if (file) {
        setLoading(!loading)
        const profilePic = await imageUploader(file, userId)
        if (profilePic) {
          setLoading(false)
          setPic(profilePic)
        }
      } else {
        console.log("Couldn't upload profile picture")
      }
    } catch (error) {
      console.log(error)
    }
  }

  const setDataLocally = (updatedData) => {
    localStorage.setItem('userId', userId)
    localStorage.setItem('email', email)
    localStorage.setItem(
      'username',
      updatedData?.username || name || localStorage.getItem('username') || ''
    )
    localStorage.setItem(
      'profilePic',
      updatedData?.profilePic || pic || imageUrl
    )
    if (updatedData?.languages !== undefined) {
      const languages = Array.isArray(updatedData.languages)
        ? updatedData.languages.join(',')
        : updatedData.languages
      localStorage.setItem(
        'languages',
        languages
      )
      localStorage.setItem(`languages:${userId}`, languages)
      localStorage.setItem('languagesAccountId', userId)
    }
  }

  const loadingComponent = (
    <RotatingLines
      visible={true}
      height='50'
      width='50'
      strokeColor='black'
      ariaLabel='rotating-lines-loading'
      strokeWidth='3'
      animationDuration='0.75'
    />
  )

  return (
    <motion.div initial={{ scale: 0.5 }} animate={{ scale: 0.9 }}>
      <Heading>{alreadyLoggedIn ? 'Edit your Profile' : 'Complete your Profile'}</Heading>
      <Container>
        <>
          <motion.label
            autoFocus={true}
            htmlFor='file-upload'
            initial={{ rotate: 280 }}
            animate={{ rotate: 360 }}
            className='w-full flex justify-center mb-2'
          >
            <Image src={pic} alt='Upload Image' />
            <div
              className={
                alreadyLoggedIn
                  ? 'absolute mt-3 flex justify-center pointer-events-none select-none'
                  : 'absolute mt-14 flex justify-center pointer-events-none select-none'
              }
            >
              {loading ? loadingComponent : ''}
            </div>
          </motion.label>
          <input
            className='hidden'
            id='file-upload'
            type='file'
            onChange={handleImageUploader}
          />
        </>
      </Container>
      <Input
        placeholder='Username'
        type='text'
        value={name}
        onChange={handleName}
        autoComplete='username'
      />
      {alreadyLoggedIn ? (
        <>
          <button
            type='button'
            className='flex justify-center items-center w-full mt-1 text-white text-lg border mt-5 mb-2 rounded-md bg-[#23233f]'
            onClick={handleNext}
          >
            Save
          </button>
          {profileError && <p role='alert' className='mt-2 text-sm text-red-500'>{profileError}</p>}
        </>
      ) : (
        <>
          <div className='grid grid-cols-2 space-x-1'>
            <SendButton value='Skip' onclick={handleSkip} />
            <SendButton value='Next' onclick={handleNext} />
          </div>
          {profileError && <p role='alert' className='mt-2 text-sm text-red-500'>{profileError}</p>}
        </>
      )}
    </motion.div>
  )
}

export default Profile
