
import {
  LayoutDashboard, Brain, Target, BookOpen, Award, Briefcase
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import '../App.css'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analysis', label: 'Skill Analysis', icon: Brain },
  { to: '/skill-gaps', label: 'Skill Gaps', icon: Target },
  { to: '/missions', label: 'Learning Missions', icon: BookOpen },
  { to: '/portfolio', label: 'My Portfolio', icon: Award },
  { to: '/careers', label: 'Career Paths', icon: Briefcase },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">Skill<span>Bridge</span></div>
      <p className="menu-label">WORKSPACE</p>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">S</div>
          <div><strong>Student</strong><small>Free Account</small></div>
        </div>
      </div>
    </aside>
  )
}
