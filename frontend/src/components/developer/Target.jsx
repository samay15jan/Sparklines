import { lazy } from 'react'
const GenerateKey = lazy(() => import('./API'))
const Docs = lazy(() => import('./Docs'))

const Target = ({ path }) => {
  const renderComponent = () => {
    switch (path) {
      case '/developer/api':
        return <GenerateKey />
      case '/developer/docs':
        return <Docs />
      default:
        return null
    }
  }

  return <div className='min-w-0 lg:col-span-4'>{renderComponent()}</div>
}

export default Target
