import styled from 'styled-components'
import tw from 'twin.macro'
import { RiAiGenerate } from 'react-icons/ri'
import { SlDocs } from 'react-icons/sl'
import { NavLink } from 'react-router-dom'
const Menu = styled.ul`
  ${tw`flex h-auto gap-1 overflow-x-auto p-3 text-sm font-medium lg:h-screen lg:flex-col lg:gap-2 lg:p-5 lg:pt-10 lg:text-xl`}
`
const Tab = styled.div`
  ${tw`flex min-w-max items-center gap-2 rounded-lg p-2 hover:bg-white/10`}
`

const SideBar = ({ activeMenu }) => {
  const menuItems = [
    {
      path: '/developer/api',
      name: 'API Keys',
      icon: <RiAiGenerate />,
    },
    {
      path: '/developer/docs',
      name: 'Docs',
      icon: <SlDocs />,
    },
  ]

  return (
    <Menu>
      {menuItems.map((item, index) => (
        <NavLink
          to={item.path}
          key={index}
          onClick={() => activeMenu(item.path)}
          className='shrink-0'
        >
          <Tab>
            {item.icon}
            {item.name}
          </Tab>
        </NavLink>
      ))}
    </Menu>
  )
}

export default SideBar
