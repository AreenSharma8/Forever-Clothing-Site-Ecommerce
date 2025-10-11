import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Routes, Route } from 'react-router-dom'
import List from './pages/List'
import Add from './pages/Add'
import Orders from './pages/Orders'
import Dashboard from './pages/Dashboard'
import Login from './components/Login'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const backendUrl = import.meta.env.VITE_BACKEND_URL
export const currency = '₹'

const App = () => {

  const [token, setToken] = useState(localStorage.getItem('token')?localStorage.getItem('token'):'')

  useEffect(()=>{
    localStorage.setItem('token',token)
  },[token])

  return (
    <div className='bg-primary min-h-screen'>
      <ToastContainer />
      { token === "" 
      ? 
      <Login setToken={setToken} /> 
      : <>
        <Navbar setToken={setToken} />
        <hr className='border-secondary' />
        <div className='flex w-full'>
          <Sidebar />
          <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-textColor text-base'>
          <Routes>
            <Route path='/' element={<Dashboard token={token} />}></Route>
            <Route path='/add' element={<Add token={token} />}></Route>
            <Route path='/list' element={<List token={token} />}></Route>
            <Route path='/orders' element={<Orders token={token} />}></Route>
          </Routes>
          </div>
        </div>
      </>}
      
    </div>
  )
}

export default App
