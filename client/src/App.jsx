import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Auth from './pages/Auth'
import ProtectedRoutes from './components/ProtectedRoutes'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <Navbar/>
    <Routes>
      <Route path="/" element={<Home/>} />
      <Route path="/auth" element={<Auth/>} />
      <Route
          path="/dashboard"
          element={
            <ProtectedRoutes>
              <div className="p-10 text-xl font-bold">
                Welcome to Dashboard! You are logged in.
              </div>
            </ProtectedRoutes>
          }
        />
    </Routes>
    </>
  )
}

export default App
