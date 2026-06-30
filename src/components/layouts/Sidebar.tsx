import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  LayoutDashboard,
  Users,
  Laptop,
  Wrench,
  Cpu,
  Truck,
  Settings,
  FileText,
  CreditCard,
  BarChart3,
  MessageSquare,
  History,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Home,
  Bell,
  HelpCircle,
} from 'lucide-react'

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  user: any
  isMobile?: boolean
}

interface NavItem {
  title: string
  href: string
  icon: React.ReactNode
  badge?: string | number
  roles?: string[]
  children?: NavItem[]
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle, user, isMobile = false }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, hasRole, hasAnyRole } = useAuth()
  const [activeItem, setActiveItem] = useState<string | null>(null)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Определяем активный пункт меню на основе текущего маршрута
    const path = location.pathname
    const active = findActiveItem(path)
    setActiveItem(active)
  }, [location.pathname])

  const findActiveItem = (path: string): string | null => {
    // Упрощенная логика для определения активного пункта
    if (path.includes('/dashboard')) return 'dashboard'
    if (path.includes('/users')) return 'users'
    if (path.includes('/devices')) return 'devices'
    if (path.includes('/orders') || path.includes('/my-orders')) return 'orders'
    if (path.includes('/parts')) return 'parts'
    if (path.includes('/suppliers')) return 'suppliers'
    if (path.includes('/services')) return 'services'
    if (path.includes('/payments')) return 'payments'
    if (path.includes('/reports')) return 'reports'
    if (path.includes('/order-comments')) return 'order-comments'
    if (path.includes('/system-settings')) return 'system-settings'
    if (path.includes('/audit-logs')) return 'audit-logs'
    if (path.includes('/profile')) return 'profile'
    return null
  }

  const toggleExpand = (itemTitle: string) => {
    const newSet = new Set(expandedItems)
    if (newSet.has(itemTitle)) {
      newSet.delete(itemTitle)
    } else {
      newSet.add(itemTitle)
    }
    setExpandedItems(newSet)
  }

  const isItemExpanded = (itemTitle: string): boolean => {
    return expandedItems.has(itemTitle)
  }

  const hasChildrenActive = (item: NavItem): boolean => {
    if (!item.children) return false
    return item.children.some(child => {
      if (child.href) {
        return location.pathname.includes(child.href.replace('/admin/', ''))
      }
      return hasChildrenActive(child)
    })
  }

  // Навигационные пункты
  const navItems: NavItem[] = [
    {
      title: 'Дашборд',
      href: '/admin/dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      roles: ['admin', 'manager', 'technician', 'accountant', 'client'],
    },
    {
      title: 'Заказы',
      href: '/admin/orders',
      icon: <Wrench className="h-5 w-5" />,
      badge: 'new',
      roles: ['admin', 'manager', 'technician'],
      children: [
        {
          title: 'Все заказы',
          href: '/admin/orders',
          icon: <FileText className="h-4 w-4" />,
          roles: ['admin', 'manager'],
        },
        {
          title: 'Мои заказы',
          href: '/admin/my-orders',
          icon: <User className="h-4 w-4" />,
          roles: ['technician'],
        },
      ],
    },
    {
      title: 'Устройства',
      href: '/admin/devices',
      icon: <Laptop className="h-5 w-5" />,
      roles: ['admin', 'manager', 'technician', 'client'],
    },
    {
      title: 'Клиенты',
      href: '/admin/users',
      icon: <Users className="h-5 w-5" />,
      roles: ['admin', 'manager'],
    },
    {
      title: 'Комплектующие',
      href: '/admin/parts',
      icon: <Cpu className="h-5 w-5" />,
      badge: 5,
      roles: ['admin', 'manager'],
    },
    {
      title: 'Поставщики',
      href: '/admin/suppliers',
      icon: <Truck className="h-5 w-5" />,
      roles: ['admin', 'manager'],
    },
    {
      title: 'Услуги',
      href: '/admin/services',
      icon: <Settings className="h-5 w-5" />,
      roles: ['admin', 'manager'],
    },
    {
      title: 'Платежи',
      href: '/admin/payments',
      icon: <CreditCard className="h-5 w-5" />,
      roles: ['admin', 'manager', 'accountant'],
    },
    {
      title: 'Отчеты',
      href: '/admin/reports',
      icon: <BarChart3 className="h-5 w-5" />,
      roles: ['admin', 'manager', 'accountant'],
    },
    {
      title: 'Комментарии',
      href: '/admin/order-comments',
      icon: <MessageSquare className="h-5 w-5" />,
      badge: '2',
      roles: ['admin', 'manager', 'technician'],
    },
    {
      title: 'Настройки',
      href: '/admin/system-settings',
      icon: <Settings className="h-5 w-5" />,
      roles: ['admin'],
    },
    {
      title: 'Журнал',
      href: '/admin/audit-logs',
      icon: <History className="h-5 w-5" />,
      roles: ['admin'],
    },
  ]

  const bottomNavItems: NavItem[] = [
    {
      title: 'Профиль',
      href: '/admin/profile',
      icon: <User className="h-5 w-5" />,
      roles: ['admin', 'manager', 'technician', 'accountant', 'client'],
    },
    {
      title: 'Выход',
      href: '#',
      icon: <LogOut className="h-5 w-5" />,
      roles: ['admin', 'manager', 'technician', 'accountant', 'client'],
    },
  ]

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault()
    logout()
  }

  const renderNavItem = (item: NavItem, level = 0) => {
    const isActive = activeItem === item.title.toLowerCase().replace(' ', '-') || 
                    location.pathname.includes(item.href.replace('/admin/', ''))
    const hasAccess = hasAnyRole(item.roles || [])
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = isItemExpanded(item.title)
    const childrenActive = hasChildrenActive(item)

    if (!hasAccess) return null

    if (isCollapsed && hasChildren) {
      // В свернутом виде показываем только родительские элементы
      return (
        <TooltipProvider key={item.title}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  "relative flex cursor-pointer items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground",
                  isActive && "bg-sidebar-hover text-sidebar-foreground",
                  childrenActive && "bg-sidebar-hover/50"
                )}
                onClick={() => {
                  if (hasChildren) {
                    toggleExpand(item.title)
                  } else {
                    navigate(item.href)
                  }
                }}
              >
                {item.icon}
                {item.badge && (
                  <Badge 
                    variant={typeof item.badge === 'number' ? 'default' : 'secondary'} 
                    className="absolute -right-2 -top-2 h-5 w-5 p-0.5 text-xs"
                  >
                    {item.badge}
                  </Badge>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-4">
              <p className="font-medium">{item.title}</p>
              {item.badge && typeof item.badge === 'number' && (
                <p className="text-sm text-muted-foreground">Новых: {item.badge}</p>
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )
    }

    return (
      <div key={item.title} className={cn(level > 0 && "ml-4")}>
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg p-2 text-sm font-medium transition-colors",
            isActive 
              ? "bg-sidebar-hover text-sidebar-foreground" 
              : "text-muted-foreground hover:bg-sidebar-hover hover:text-sidebar-foreground",
            childrenActive && "bg-sidebar-hover/50"
          )}
          onClick={() => {
            if (hasChildren) {
              toggleExpand(item.title)
            } else if (item.title === 'Выход') {
              handleLogout
            } else {
              navigate(item.href)
            }
          }}
        >
          <span className="flex items-center justify-center">{item.icon}</span>
          {!isCollapsed && (
            <>
              <span className="flex-1">{item.title}</span>
              {item.badge && (
                <Badge 
                  variant={typeof item.badge === 'number' ? 'default' : 'secondary'} 
                  className="text-xs"
                >
                  {item.badge}
                </Badge>
              )}
              {hasChildren && (
                <motion.span 
                  animate={{ rotate: isExpanded ? 180 : 0 }} 
                  className="text-muted-foreground"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              )}
            </>
          )}
        </div>

        {/* Дочерние элементы */}
        {hasChildren && isExpanded && !isCollapsed && (
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-1 space-y-1 pl-6">
                  {item.children?.map((child) => renderNavItem(child, level + 1))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r border-border bg-sidebar text-sidebar-foreground",
        isMobile ? "w-72" : "w-72",
        isCollapsed && !isMobile && "w-20"
      )}
    >
      {/* Логотип */}
      <div className="flex h-20 items-center justify-between border-b border-border p-4">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">TR</span>
            </div>
            <div>
              <h1 className="text-lg font-bold">ТехноРемонт</h1>
              <p className="text-xs text-muted-foreground">Админ-панель</p>
            </div>
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary mx-auto">
            <span className="text-lg font-bold text-primary-foreground">TR</span>
          </div>
        )}

        {/* Кнопка свертывания */}
        {!isMobile && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onToggle}
            className={cn(
              "rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground",
              isCollapsed && "absolute -right-6 top-8 bg-background shadow-lg"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </motion.button>
        )}
      </div>

      {/* Навигационное меню */}
      <div className="flex-1 overflow-y-auto p-4 sidebar-scroll">
        <div className="space-y-1">
          {navItems.map((item) => renderNavItem(item))}
        </div>

        {/* Разделитель */}
        <Separator className="my-4 bg-border" />

        {/* Нижние элементы меню */}
        <div className="space-y-1">
          {bottomNavItems.map((item) => (
            item.title === 'Выход' ? (
              <div
                key={item.title}
                className={cn(
                  "flex items-center gap-3 rounded-lg p-2 text-sm font-medium transition-colors",
                  activeItem === item.title.toLowerCase() 
                    ? "bg-sidebar-hover text-sidebar-foreground" 
                    : "text-muted-foreground hover:bg-sidebar-hover hover:text-sidebar-foreground"
                )}
                onClick={handleLogout}
              >
                <span className="flex items-center justify-center">{item.icon}</span>
                {!isCollapsed && <span className="flex-1">{item.title}</span>}
              </div>
            ) : renderNavItem(item)
          ))}
        </div>
      </div>

      {/* Информация о пользователе */}
      <div className="border-t border-border p-4">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Avatar className={cn("h-10 w-10", isCollapsed && "h-8 w-8")}>
                  <AvatarImage src={user?.avatar || '/avatars/default.png'} alt={user?.firstName} />
                  <AvatarFallback className="text-xs">
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              {!isCollapsed && (
                <TooltipContent side="right" className="ml-4">
                  <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Роль: {user?.role}
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>

          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{user?.firstName} {user?.lastName}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Иконка для ChevronDown
const ChevronDown = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
)

export default Sidebar
