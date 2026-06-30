import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import { Home, ChevronRight } from 'lucide-react'

const Breadcrumb = () => {
  const location = useLocation()
  const { hasRole } = useAuth()

  // Определяем маршруты для хлебных крошек
  const getBreadcrumbItems = () => {
    const pathnames = location.pathname.split('/').filter((item) => item && item !== 'admin')
    
    if (pathnames.length === 0) {
      return [
        { name: 'Дашборд', path: '/admin/dashboard' },
      ]
    }

    const items = pathnames.map((value, index) => {
      const path = `/admin/${pathnames.slice(0, index + 1).join('/')}`
      
      // Переводим технические имена в читаемые
      const nameMap: Record<string, string> = {
        'dashboard': 'Дашборд',
        'users': 'Пользователи',
        'devices': 'Устройства',
        'orders': 'Заказы',
        'my-orders': 'Мои заказы',
        'parts': 'Комплектующие',
        'suppliers': 'Поставщики',
        'services': 'Услуги',
        'payments': 'Платежи',
        'reports': 'Отчеты',
        'order-comments': 'Комментарии',
        'system-settings': 'Настройки системы',
        'audit-logs': 'Журнал действий',
        'profile': 'Профиль',
        'create': 'Создание',
        'edit': 'Редактирование',
      }

      const name = nameMap[value] || value.charAt(0).toUpperCase() + value.slice(1)
      
      return {
        name,
        path,
        isCurrent: index === pathnames.length - 1,
      }
    })

    // Добавляем главную страницу в начало
    items.unshift({
      name: 'Дашборд',
      path: '/admin/dashboard',
      isCurrent: false,
    })

    return items
  }

  const breadcrumbItems = getBreadcrumbItems()

  return (
    <nav className="flex" aria-label="Хлебные крошки">
      <ol className="flex items-center space-x-2 text-sm">
        {breadcrumbItems.map((item, index) => (
          <li key={item.path} className="flex items-center">
            {index > 0 && (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
            {item.isCurrent ? (
              <span className="text-foreground font-medium">{item.name}</span>
            ) : (
              <Link
                to={item.path}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default Breadcrumb
