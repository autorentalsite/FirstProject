import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { Toaster } from '@/components/ui/toaster'
import { AnimatePresence, motion } from 'framer-motion'

// Layouts
import AdminLayout from '@/components/layouts/AdminLayout'
import AuthLayout from '@/components/layouts/AuthLayout'

// Pages
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import UsersPage from '@/pages/UsersPage'
import DevicesPage from '@/pages/DevicesPage'
import RepairOrdersPage from '@/pages/RepairOrdersPage'
import PartsPage from '@/pages/PartsPage'
import SuppliersPage from '@/pages/SuppliersPage'
import ServicesPage from '@/pages/ServicesPage'
import PaymentsPage from '@/pages/PaymentsPage'
import ReportsPage from '@/pages/ReportsPage'
import OrderCommentsPage from '@/pages/OrderCommentsPage'
import SystemSettingsPage from '@/pages/SystemSettingsPage'
import AuditLogsPage from '@/pages/AuditLogsPage'
import ProfilePage from '@/pages/ProfilePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Components
import PrivateRoute from '@/components/PrivateRoute'
import LoadingSpinner from '@/components/LoadingSpinner'

function App() {
  const location = useLocation()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Имитация загрузки приложения
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <AuthProvider>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen bg-background"
        >
          <Routes>
            {/* Публичные маршруты */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Защищенные маршруты */}
            <Route element={<PrivateRoute />}>
              <Route element={<AdminLayout />}>
                {/* Дашборд */}
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                
                {/* Пользователи */}
                <Route path="/admin/users" element={<UsersPage />} />
                
                {/* Устройства */}
                <Route path="/admin/devices" element={<DevicesPage />} />
                
                {/* Заказы на ремонт */}
                <Route path="/admin/orders" element={<RepairOrdersPage />} />
                <Route path="/admin/my-orders" element={<RepairOrdersPage isMyOrders={true} />} />
                
                {/* Комплектующие */}
                <Route path="/admin/parts" element={<PartsPage />} />
                
                {/* Поставщики */}
                <Route path="/admin/suppliers" element={<SuppliersPage />} />
                
                {/* Услуги */}
                <Route path="/admin/services" element={<ServicesPage />} />
                
                {/* Платежи */}
                <Route path="/admin/payments" element={<PaymentsPage />} />
                
                {/* Отчеты */}
                <Route path="/admin/reports" element={<ReportsPage />} />
                
                {/* Комментарии к заказам */}
                <Route path="/admin/order-comments" element={<OrderCommentsPage />} />
                
                {/* Настройки системы */}
                <Route path="/admin/system-settings" element={<SystemSettingsPage />} />
                
                {/* Журнал действий */}
                <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
                
                {/* Профиль */}
                <Route path="/admin/profile" element={<ProfilePage />} />
                
                {/* Перенаправление с корня */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              </Route>
            </Route>

            {/* Перенаправления */}
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            
            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          
          <Toaster />
        </motion.div>
      </AnimatePresence>
    </AuthProvider>
  )
}

export default App
