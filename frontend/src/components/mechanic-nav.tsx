import { ArrowLeft, Bell, CalendarDays, LayoutDashboard, LogOut, PanelLeftClose, PanelLeftOpen, Wrench } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import CompanyLogo from './CompanyLogo'

function handleSignOut() {
  localStorage.removeItem('jenna_car_token')
  localStorage.removeItem('jenna_car_user')
  window.location.href = '/sign-in'
}

export default function MechanicNav({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const location = useLocation()
  const links = [
    { to: '/mechanic', label: 'Mi taller', icon: LayoutDashboard, onboarding: 'workshop' },
    { to: '/mechanic#mechanic-agenda', label: 'Agenda asignada', icon: CalendarDays, onboarding: 'mechanic-agenda' },
    { to: '/mechanic#repair-photos', label: 'Trabajos y avances', icon: Wrench, onboarding: 'mechanic-detail' },
    { to: '/notificaciones', label: 'Notificaciones', icon: Bell, onboarding: 'notifications' },
  ]

  return <aside className={`admin-sidebar ${collapsed ? 'is-collapsed' : ''}`}>
    <div className="admin-sidebar-brand"><a href="/" aria-label="Jenna Car, inicio"><CompanyLogo variant="dark" className="admin-company-logo" /><small className="sidebar-label">PANEL MECÁNICO</small></a></div>
    <button type="button" onClick={onToggle} className="sidebar-toggle" aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'} aria-expanded={!collapsed} aria-controls="mechanic-navigation">{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}<span className="sidebar-label">Contraer menú</span></button>
    <nav aria-label="Panel mecánico" id="mechanic-navigation">
      <div className="sidebar-group"><p className="sidebar-label">Taller</p>{links.map(({ to, label, icon: Icon, onboarding }) => <NavLink key={label} to={to} data-onboarding={onboarding} title={label} aria-label={label} className={({ isActive }) => {
        const isSectionActive = label === 'Mi taller'
          ? location.pathname === '/mechanic' && !location.hash
          : label === 'Agenda asignada'
            ? location.pathname === '/mechanic' && location.hash === '#mechanic-agenda'
            : label === 'Trabajos y avances'
              ? location.pathname === '/mechanic' && location.hash === '#repair-photos'
              : isActive
        return `sidebar-link ${isSectionActive ? 'is-active' : ''}`
      }}><Icon size={18} /><span className="sidebar-label">{label}</span></NavLink>)}</div>
    </nav>
    <div className="sidebar-footer">
      <span className="sidebar-label">Espacio del mecánico</span>
      <a href="/" className="sidebar-link mt-2 text-white/80 hover:text-white" style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)' }} title="Volver a la página principal de Jenna Car" aria-label="Volver a la página principal"><ArrowLeft size={17} className="text-red-400" /><span className="sidebar-label font-medium">Volver a la web</span></a>
      <button type="button" onClick={handleSignOut} aria-label="Cerrar sesión"><LogOut size={16} /><span className="sidebar-label">Cerrar sesión</span></button>
    </div>
  </aside>
}

