import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

// Components
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import Breadcrumb from '@/components/Breadcrumb'

interface AdminLayoutProps {
  children?: React.ReactNode
}

const AdminLayout: React.FC<AdminLayoutProps> = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    // Закрываем мобильное меню при изменении маршрута
    setIsMobileSidebarOpen(false)
  }, [location.pathname])

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed)
  }

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen)
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      {/* Мобильная панель навигации */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Navbar 
          onMenuClick={toggleMobileSidebar} 
          user={user} 
          onLogout={logout}
        />
      </div>

      {/* Сайдбар для десктопа */}
      <div className="hidden lg:flex">
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          onToggle={toggleSidebar}
          user={user}
        />
      </div>

      {/* Мобильный сайдбар */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div 
              className="fixed inset-0 bg-black/50" 
              onClick={toggleMobileSidebar}
            />
            <div className="relative h-full w-72 bg-sidebar shadow-xl">
              <Sidebar 
                isCollapsed={false} 
                onToggle={toggleMobileSidebar}
                user={user}
                isMobile={true}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Основной контент */}
      <main
        className={cn(
          "flex-1 transition-all duration-300 ease-in-out",
          "lg:ml-0",
          isSidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
        )}
      >
        {/* Навигационная панель для десктопа */}
        <div className="hidden lg:block sticky top-0 z-30 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Navbar 
            onMenuClick={toggleSidebar} 
            user={user} 
            onLogout={logout}
          />
        </div>

        {/* Область контента */}
        <div className="p-4 lg:p-6">
          {/* Хлебные крошки */}
          <div className="mb-6">
            <Breadcrumb />
          </div>
          
          {/* Контент страницы */}
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

export default AdminLayout
