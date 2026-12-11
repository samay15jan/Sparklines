import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '@uidotdev/usehooks'

const API = () => {
  const navigate = useNavigate()
  const [expiry, setExpiry] = useState('30d')
  const [apiKey, setApiKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useDocumentTitle('Sparklines - API Keys')

  async function generateKey() {
    const userId = localStorage.getItem('userId')
    if (!userId) {
      navigate('/auth')
      return
    }

    setLoading(true)
    setMessage('')
    setApiKey('')
    try {
      const response = await axios.post(
        'https://sparklines-backend.samay15jan.xyz/token/generate',
        { userId, expiry }
      )
      const key = response.data?.data?.apiKey
      if (!key) throw new Error(response.data?.message || 'Key was not returned')
      setApiKey(key)
      setMessage('Copy and store this key securely. It may not be shown again.')
    } catch (error) {
      setMessage(
        error.response?.data?.message || error.message || 'Unable to generate API key.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(apiKey)
      setMessage('API key copied.')
    } catch {
      setMessage('Clipboard access is unavailable. Select and copy the key.')
    }
  }

  return (
    <div className='w-full min-w-0 p-4 sm:p-8'>
      <h1 className='text-3xl font-bold'>API Keys</h1>
      <p className='mt-3 text-sm opacity-60'>Generate a token for your Sparklines integrations.</p>

      <section className='mt-8 max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-5'>
        <h2 className='text-lg font-semibold'>Generate API Key</h2>
        <p className='mt-2 text-sm opacity-60'>Choose how long the generated token remains valid.</p>
        <select
          value={expiry}
          onChange={(event) => setExpiry(event.target.value)}
          className='mt-5 w-full rounded-lg bg-[#242424] p-3 text-white'
          aria-label='Token expiration'
        >
          <option value='24h'>24 Hours</option>
          <option value='7d'>7 Days</option>
          <option value='30d'>30 Days</option>
          <option value='never'>Never expires</option>
        </select>
        <button
          type='button'
          onClick={generateKey}
          disabled={loading}
          className='mt-5 rounded-full bg-white px-6 py-3 font-semibold text-black disabled:opacity-50'
        >
          {loading ? 'Generating...' : 'Generate Key'}
        </button>
        {apiKey && (
          <div className='mt-6'>
            <label htmlFor='generated-api-key' className='mb-2 block text-sm font-semibold'>Your API Key</label>
            <div className='flex flex-col gap-2 sm:flex-row'>
              <input
                id='generated-api-key'
                readOnly
                value={apiKey}
                className='min-w-0 flex-1 rounded-lg bg-black p-3 text-sm'
              />
              <button type='button' onClick={copyKey} className='rounded-lg bg-white px-5 py-3 font-semibold text-black'>
                Copy
              </button>
            </div>
          </div>
        )}
        {message && <p role='status' className='mt-4 break-words text-sm opacity-80'>{message}</p>}
      </section>

      <section className='mt-8 max-w-2xl rounded-2xl border border-white/10 p-5'>
        <h2 className='text-lg font-semibold'>Documentation</h2>
        <p className='mt-2 text-sm opacity-60'>Learn how to authenticate requests and integrate Sparklines.</p>
        <a
          href='https://docs.sparklines.samay15jan.com/developer/docs'
          target='_blank'
          rel='noreferrer'
          className='mt-4 inline-block text-sm font-semibold underline'
        >
          Read API Documentation
        </a>
      </section>
    </div>
  )
}

export default API
