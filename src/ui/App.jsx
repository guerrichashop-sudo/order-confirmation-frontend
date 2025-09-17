import React from 'react'
import { NavLink, Routes, Route } from 'react-router-dom'
import Dashboard from './Dashboard'
import Orders from './Orders'

export default function App(){
  return (
    <div>
      <nav className="nav">
        <NavLink to="/" end className={({isActive}) => isActive ? 'active' : ''}>لوحة التحكم</NavLink>
        <NavLink to="/orders" className={({isActive}) => isActive ? 'active' : ''}>الطلبيات</NavLink>
      </nav>
      <div className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>
      </div>
    </div>
  )
}