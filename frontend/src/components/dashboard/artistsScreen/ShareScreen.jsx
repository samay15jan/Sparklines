import { useEffect, useRef, useState } from 'react'
import QRCodeStyling from 'qr-code-styling'
import { motion } from 'framer-motion'

// One shared instance: the canvas is moved into whichever ShareScreen is mounted.
const qrCode = new QRCodeStyling({
  type: 'canvas',
  shape: 'square',
  width: 480,
  height: 480,
  margin: 0,
  qrOptions: { errorCorrectionLevel: 'M' },
  dotsOptions: { type: 'extra-rounded', color: '#0a0a0a' },
  backgroundOptions: { color: '#ffffff' },
  cornersSquareOptions: { type: 'extra-rounded', color: '#0a0a0a' },
  cornersDotOptions: { type: 'dot', color: '#0a0a0a' },
})

const ShareScreen = ({ newURL }) => {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    element.innerHTML = ''
    qrCode.append(element)
    return () => {
      element.innerHTML = ''
    }
  }, [])

  useEffect(() => {
    qrCode.update({ data: newURL })
  }, [newURL])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(newURL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <motion.div
      key='qr'
      className='w-full'
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* white tile = maximum contrast, so phones scan it instantly */}
      <div className='mx-auto aspect-square w-full max-w-[22rem] rounded-3xl bg-white p-5 shadow-xl'>
        <div
          ref={ref}
          className='h-full w-full [&>canvas]:!h-full [&>canvas]:!w-full'
        />
      </div>

      <div className='mx-auto mt-3 flex max-w-[22rem] items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1 pl-4'>
        <span className='min-w-0 flex-1 truncate text-xs opacity-70'>
          {newURL?.replace('https://', '')}
        </span>
        <button
          type='button'
          onClick={copyLink}
          className='h-8 shrink-0 rounded-full bg-white px-4 text-xs font-bold text-black transition active:scale-95'
        >
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <p className='mt-2 text-center text-[11px] opacity-50'>
        Scan the code or copy the link to share this song
      </p>
    </motion.div>
  )
}

export default ShareScreen
