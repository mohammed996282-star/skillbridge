
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import { supabase } from '../lib/supabase'
import '../App.css'

export default function MainLayout() {
  const navigate = useNavigate()

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard">
      <Sidebar />
      <main className="dashboard-main">
        <div className="logout-row">
          <button onClick={logout}>Log out ↗</button>
        </div>
        <Outlet />
      </main>
    </div>
  )
}
