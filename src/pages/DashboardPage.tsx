import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { getRepairOrderStats } from '@/services/api'
import {
  LayoutDashboard,
  Users,
  Laptop,
  Wrench,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Package,
  CreditCard,
  BarChart3,
  Activity,
  Calendar,
  Plus,
} from 'lucide-react'
import { motion } from 'framer-motion'

// Типы для статистики
interface DashboardStats {
  totalOrders: number
  completedOrders: number
  pendingOrders: number
  totalRevenue: number
  activeUsers: number
  lowStockParts: number
}

interface ChartData {
  labels: string[]
  data: number[]
}

const DashboardPage = () => {
  const { user, hasRole } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true)
        
        // Получаем статистику заказов
        const orderStats = await getRepairOrderStats()
        
        // Имитируем получение других данных
        await new Promise(resolve => setTimeout(resolve, 500))
        
        setStats({
          totalOrders: orderStats.total,
          completedOrders: orderStats.byStatus.completed,
          pendingOrders: orderStats.byStatus.new + orderStats.byStatus.diagnosing + orderStats.byStatus.waiting_for_parts + orderStats.byStatus.in_repair,
          totalRevenue: orderStats.totalRevenue,
          activeUsers: 42, // Моковые данные
          lowStockParts: 3, // Моковые данные
        })
      } catch (error) {
        console.error('Ошибка загрузки статистики:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  // Моковые данные для графиков
  const weeklyOrders: ChartData = {
    labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    data: [12, 19, 8, 15, 22, 10, 5],
  }

  const revenueByService: ChartData = {
    labels: ['Диагностика', 'Ремонт', 'Установка', 'Чистка', 'Другое'],
    data: [35, 45, 10, 5, 5],
  }

  const orderStatusDistribution = [
    { status: 'Новые', count: 5, color: 'bg-blue-500' },
    { status: 'В работе', count: 8, color: 'bg-yellow-500' },
    { status: 'Завершены', count: 12, color: 'bg-green-500' },
    { status: 'Отменены', count: 2, color: 'bg-red-500' },
  ]

  const recentOrders = [
    { id: '#ROR-2024-006', client: 'Иван Иванов', device: 'Dell XPS 15', status: 'new', date: '2 часа назад' },
    { id: '#ROR-2024-005', client: 'Мария Петрова', device: 'HP Pavilion', status: 'completed', date: '1 день назад' },
    { id: '#ROR-2024-004', client: 'Алексей Сидоров', device: 'MacBook Pro', status: 'in_repair', date: '2 дня назад' },
    { id: '#ROR-2024-003', client: 'Елена Кузнецова', device: 'Lenovo ThinkPad', status: 'waiting_for_parts', date: '3 дня назад' },
    { id: '#ROR-2024-002', client: 'Дмитрий Новиков', device: 'ASUS ROG', status: 'diagnosing', date: '4 дня назад' },
  ]

  const quickActions = [
    { 
      title: 'Новый заказ', 
      description: 'Создать новый заказ на ремонт', 
      icon: <Plus className="h-4 w-4" />, 
      href: '/admin/orders',
      color: 'bg-blue-500',
      role: ['admin', 'manager'],
    },
    { 
      title: 'Добавить устройство', 
      description: 'Добавить новое устройство', 
      icon: <Laptop className="h-4 w-4" />, 
      href: '/admin/devices',
      color: 'bg-green-500',
      role: ['admin', 'manager', 'technician'],
    },
    { 
      title: 'Добавить клиента', 
      description: 'Добавить нового клиента', 
      icon: <Users className="h-4 w-4" />, 
      href: '/admin/users',
      color: 'bg-purple-500',
      role: ['admin', 'manager'],
    },
    { 
      title: 'Создать отчет', 
      description: 'Генерация отчета', 
      icon: <BarChart3 className="h-4 w-4" />, 
      href: '/admin/reports',
      color: 'bg-orange-500',
      role: ['admin', 'manager', 'accountant'],
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge variant="secondary">Новый</Badge>
      case 'completed':
        return <Badge variant="default">Завершен</Badge>
      case 'in_repair':
        return <Badge variant="outline">В ремонте</Badge>
      case 'waiting_for_parts':
        return <Badge variant="secondary">Ожидает запчасти</Badge>
      case 'diagnosing':
        return <Badge variant="outline">Диагностика</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(amount)
  }

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Заголовок */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Дашборд</h1>
        <p className="text-muted-foreground">
          Добро пожаловать в административную панель, {user?.firstName}!
        </p>
      </div>

      {/* Статистика */}
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between space-y-2">
          <TabsList>
            <TabsTrigger value="overview">Обзор</TabsTrigger>
            <TabsTrigger value="analytics">Аналитика</TabsTrigger>
            <TabsTrigger value="reports">Отчеты</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4">
          {/* Верхние карточки статистики */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Всего заказов</p>
                    <p className="text-2xl font-bold">{stats?.totalOrders || 0}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/20">
                    <Wrench className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="text-green-600 dark:text-green-400">+12%</span> за последний месяц
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Выручка</p>
                    <p className="text-2xl font-bold">{stats ? formatCurrency(stats.totalRevenue) : '₽0'}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
                    <CreditCard className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="text-green-600 dark:text-green-400">+8%</span> за последний месяц
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Завершенные заказы</p>
                    <p className="text-2xl font-bold">{stats?.completedOrders || 0}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/20">
                    <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="text-purple-600 dark:text-purple-400">95% удовлетворенность</span>
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Активные пользователи</p>
                    <p className="text-2xl font-bold">{stats?.activeUsers || 0}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20">
                    <Users className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="text-orange-600 dark:text-orange-400">+5 новых</span> за неделю
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Быстрые действия */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {quickActions
              .filter(action => hasRole(action.role))
              .map((action) => (
                <Card 
                  key={action.title}
                  className="card-hover cursor-pointer transition-transform hover:scale-105"
                  onClick={() => window.location.href = action.href}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}>
                        <span className="text-white">{action.icon}</span>
                      </div>
                      <div>
                        <p className="font-medium">{action.title}</p>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>

          {/* Недавно добавленные заказы */}
          <Card>
            <CardHeader>
              <CardTitle>Недавно добавленные заказы</CardTitle>
              <CardDescription>Последние 5 заказов в системе</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-3 text-left font-semibold">Номер заказа</th>
                      <th className="p-3 text-left font-semibold">Клиент</th>
                      <th className="p-3 text-left font-semibold">Устройство</th>
                      <th className="p-3 text-left font-semibold">Статус</th>
                      <th className="p-3 text-left font-semibold">Дата</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order, index) => (
                      <tr key={order.id} className="border-b hover:bg-muted/50">
                        <td className="p-3">{order.id}</td>
                        <td className="p-3">{order.client}</td>
                        <td className="p-3">{order.device}</td>
                        <td className="p-3">{getStatusBadge(order.status)}</td>
                        <td className="p-3 text-muted-foreground">{order.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/orders">Показать все заказы</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {/* Графики */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Заказы по дням недели</CardTitle>
                <CardDescription>Количество заказов за последнюю неделю</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-end justify-between p-4">
                  {weeklyOrders.labels.map((label, index) => (
                    <div key={label} className="flex flex-col items-center gap-2">
                      <div 
                        className="w-8 bg-primary rounded-t" 
                        style={{ height: `${weeklyOrders.data[index] * 4}px` }}
                      />
                      <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Распределение по услугам</CardTitle>
                <CardDescription>Доля дохода по типам услуг</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center p-4">
                  <div className="relative w-48 h-48">
                    {revenueByService.labels.map((label, index) => {
                      const startAngle = index * (360 / revenueByService.labels.length)
                      const endAngle = startAngle + (revenueByService.data[index] / 100) * 360
                      const color = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-red-500'][index]
                      
                      return (
                        <div
                          key={label}
                          className={`absolute w-full h-full ${color}`}
                          style={{
                            clipPath: `polygon(50% 50%, 50% 0%, ${50 + 48 * Math.cos((startAngle * Math.PI) / 180)}% ${50 + 48 * Math.sin((startAngle * Math.PI) / 180)}%, ${50 + 48 * Math.cos((endAngle * Math.PI) / 180)}% ${50 + 48 * Math.sin((endAngle * Math.PI) / 180)}%)`,
                          }}
                        />
                      )
                    })}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-lg font-bold">100%</p>
                        <p className="text-xs text-muted-foreground">Всего</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {revenueByService.labels.map((label, index) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-red-500'][index]}`} />
                      <span className="text-sm">{label}</span>
                      <span className="ml-auto text-sm">{revenueByService.data[index]}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Статусы заказов */}
          <Card>
            <CardHeader>
              <CardTitle>Статусы заказов</CardTitle>
              <CardDescription>Распределение заказов по статусам</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orderStatusDistribution.map((item) => {
                  const total = orderStatusDistribution.reduce((sum, i) => sum + i.count, 0)
                  const percentage = (item.count / total) * 100
                  
                  return (
                    <div key={item.status} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.status}</span>
                        <span className="text-sm text-muted-foreground">{item.count} ({Math.round(percentage)}%)</span>
                      </div>
                      <Progress value={percentage} className={`h-2 ${item.color}`} />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Отчеты</CardTitle>
              <CardDescription>Генерация и просмотр отчетов</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { title: 'Ежедневный отчет', description: 'Отчет по заказам за сегодня', href: '/admin/reports/daily' },
                  { title: 'Недельный отчет', description: 'Отчет по заказам за неделю', href: '/admin/reports/weekly' },
                  { title: 'Месячный отчет', description: 'Отчет по заказам за месяц', href: '/admin/reports/monthly' },
                  { title: 'Отчет по техникам', description: 'Производительность техников', href: '/admin/reports/technicians' },
                  { title: 'Финансовый отчет', description: 'Финансовая отчетность', href: '/admin/reports/finance' },
                  { title: 'Отчет по запасам', description: 'Уровень запасов комплектующих', href: '/admin/reports/inventory' },
                ].map((report) => (
                  <Card key={report.title} className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="space-y-2">
                        <h3 className="font-medium">{report.title}</h3>
                        <p className="text-sm text-muted-foreground">{report.description}</p>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={report.href}>Сгенерировать</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}

export default DashboardPage
