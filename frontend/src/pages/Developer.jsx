import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '@uidotdev/usehooks'
import SideBar from '../components/developer/SideBar'
import Target from '../components/developer/Target'
import styled from 'styled-components'
import tw from 'twin.macro'

const Container = styled.div`
  ${tw`grid min-h-screen grid-cols-1 lg:grid-cols-5`}
`

const Developer = () => {
  const location = useLocation()
  const [path, setPath] = useState(location.pathname)
  var userId = localStorage.getItem('userId')
  const navigate = useNavigate()

  useEffect(() => {
    userId = localStorage.getItem('userId')
    if (!userId) {
      navigate('/')
    }
  }, [userId])

  useEffect(() => {
    setPath(location.pathname)
  }, [location.pathname])

  function handlePath(path) {
    setPath(path)
  }

  useDocumentTitle('Sparklines - Developer')

  return (
    <>
      <Container>
        <SideBar activeMenu={handlePath} />
        <Target path={path} />
      </Container>
    </>
  )
}

export default Developer
