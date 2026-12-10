import { LuDownload } from 'react-icons/lu'

const DownloadURL = ({ songData, isPublic }) => {
  const name = songData?.name
  const fileUrl = songData?.downloadUrl?.[4]?.link

  const handleDownload = async () => {
    try {
      if (!fileUrl && !name) {
        return
      }
      const data = await fetch(fileUrl)
      const blob = await data.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download failed:', error)
    }
  }
  return (
    <button
      type='button'
      aria-label='Download'
      onClick={handleDownload}
      className={isPublic ? 'mb-2' : undefined}
    >
      <LuDownload size={isPublic ? 18 : 25} />
    </button>
  )
}

export default DownloadURL
