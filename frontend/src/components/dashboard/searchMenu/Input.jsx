import { useEffect, useState } from 'react'
import styled from 'styled-components'
import tw from 'twin.macro'
import { useNavigate, useParams } from 'react-router-dom'

const Container = styled.div`
  ${tw`flex w-full min-w-0`}
`
const SearchInput = styled.input`
  ${tw`mt-10 lg:mt-0 w-full lg:w-1/3 min-w-0 bg-[#242424] text-white text-sm px-5 py-3 rounded-full drop-shadow-md`}
  &:hover {
    background: #2a2a2a;
  }
  &:focus {
    outline: 2px solid white;
  }
`

const Input = ({ SearchText }) => {
  const { query } = useParams()
  const [newQuery, setNewQuery] = useState(() => query?.replaceAll('+', ' ') || '')
  const navigate = useNavigate()

  useEffect(() => {
    SearchText(newQuery)
  }, [newQuery, SearchText])

  useEffect(() => {
    setNewQuery(query?.replaceAll('+', ' ') || '')
  }, [query])

  const handleInputChange = (event) => {
    const newText = event.target.value
    const modifiedText = newText.trim()
    navigate(
      modifiedText
        ? `/dashboard/search/${encodeURIComponent(modifiedText)}`
        : '/dashboard/search',
      { replace: true }
    )
    setNewQuery(newText)
  }

  return (
    <Container>
      <SearchInput
        autoFocus
        accessKey='s'
        type='search'
        placeholder='What do you want to play?'
        onChange={(event) => handleInputChange(event)}
        value={newQuery}
        autoComplete='off'
        aria-label='Search music'
      />
    </Container>
  )
}

export default Input
