import React from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'

const Sidebar = () => {
  return (
    <div className='w-[18%] min-h-screen border-r-2 border-secondary bg-primary'>
      <div className='flex flex-col gap-4 pt-6 pl-[20%] text-[15px] text-textColor'>

        <NavLink className='flex items-center gap-3 border border-secondary border-r-0 px-3 py-2 rounded-l bg-primary' to="/">
            <img className='w-5 h-5' src={assets.add_icon} alt="" />
            <p className='hidden md:block'>Dashboard</p>
        </NavLink>

        <NavLink className='flex items-center gap-3 border border-secondary border-r-0 px-3 py-2 rounded-l bg-primary' to="/add">
            <img className='w-5 h-5' src={assets.add_icon} alt="" />
            <p className='hidden md:block'>Add Items</p>
        </NavLink>

        <NavLink className='flex items-center gap-3 border border-secondary border-r-0 px-3 py-2 rounded-l bg-primary' to="/list">
            <img className='w-5 h-5' src={assets.order_icon} alt="" />
            <p className='hidden md:block'>List Items</p>
        </NavLink>

        <NavLink className='flex items-center gap-3 border border-secondary border-r-0 px-3 py-2 rounded-l bg-primary' to="/orders">
            <img className='w-5 h-5' src={assets.order_icon} alt="" />
            <p className='hidden md:block'>Orders</p>
        </NavLink>

      </div>
    </div>
  )
}

export default Sidebar
