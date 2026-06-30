import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, Wrench, Clock, CheckCircle, XCircle, PauseCircle, PlayCircle, User, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getRepairOrders, deleteRepairOrder, RepairOrder, RepairOrderStatus, RepairOrderPriority } from '@/services/api'

interface RepairOrdersPageProps {
  isMyOrders?: boolean
}

const RepairOrdersPage: React.FC<RepairOrdersPageProps> = ({ isMyOrders = false }) => {
  const { user, hasRole } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<RepairOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<RepairOrderStatus | 'all'>('all')
  const [priorityFilter, setPriorityFilter] = useState<RepairOrderPriority | 'all'>('all')
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      let data: RepairOrder[]
      
      if (isMyOrders && user) {
        // Получаем заказы текущего техника
        const allOrders = await getRepairOrders()
        data = allOrders.filter(order => order.assignedTechnicianId === user.id)
      } else {
        data = await getRepairOrders()
      }
      
      setOrders(data)
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить заказы',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteOrder = async (id: string) => {
    try {
      const success = await deleteRepairOrder(id)
      if (success) {
        setOrders(orders.filter(order => order.id !== id))
        toast({
          title: 'Успех',
          description: 'Заказ удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления заказа:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить заказ',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedOrders.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы один заказ',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedOrders.map(id => deleteRepairOrder(id))
      )
      if (results.every(r => r)) {
        setOrders(orders.filter(order => !selectedOrders.includes(order.id)))
        setSelectedOrders([])
        toast({
          title: 'Успех',
          description: `${selectedOrders.length} заказов удалено`,
        })
      }
    } catch (error) {
      console.error('Ошибка группового действия:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось выполнить групповой действие',
        variant: 'destructive',
      })
    }
  }

  const toggleSelectOrder = (id: string) => {
    setSelectedOrders(prev => 
      prev.includes(id) ? prev.filter(orderId => orderId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedOrders.length === filteredOrders.length) {
      setSelectedOrders([])
    } else {
      setSelectedOrders(filteredOrders.map(order => order.id))
    }
  }

  const getStatusBadge = (status: RepairOrderStatus) => {
    const statusConfig: Record<RepairOrderStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive'; color: string }> = {
      new: { label: 'Новый', variant: 'secondary', color: 'bg-blue-500' },
      diagnosing: { label: 'Диагностика', variant: 'outline', color: 'bg-yellow-500' },
      waiting_for_parts: { label: 'Ожидает запчасти', variant: 'secondary', color: 'bg-orange-500' },
      in_repair: { label: 'В ремонте', variant: 'secondary', color: 'bg-purple-500' },
      testing: { label: 'Тестирование', variant: 'outline', color: 'bg-cyan-500' },
      completed: { label: 'Завершен', variant: 'default', color: 'bg-green-500' },
      cancelled: { label: 'Отменен', variant: 'destructive', color: 'bg-red-500' },
      returned: { label: 'Возвращен', variant: 'outline', color: 'bg-gray-500' },
    }
    return (
      <Badge 
        variant={statusConfig[status].variant} 
        className={statusConfig[status].color}
      >
        {statusConfig[status].label}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: RepairOrderPriority) => {
    const priorityConfig: Record<RepairOrderPriority, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive'; color: string }> = {
      low: { label: 'Низкий', variant: 'outline', color: 'bg-gray-500' },
      medium: { label: 'Средний', variant: 'secondary', color: 'bg-blue-500' },
      high: { label: 'Высокий', variant: 'default', color: 'bg-orange-500' },
      urgent: { label: 'Срочный', variant: 'destructive', color: 'bg-red-500' },
    }
    return (
      <Badge 
        variant={priorityConfig[priority].variant} 
        className={priorityConfig[priority].color}
      >
        {priorityConfig[priority].label}
      </Badge>
    )
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchQuery === '' || 
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.client.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.client.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.device.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.device.model.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || order.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return '₽0'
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isMyOrders ? 'Мои заказы' : 'Заказы на ремонт'}
          </h1>
          <p className="text-muted-foreground">
            Управление заказами на ремонт компьютерной техники
          </p>
        </div>
        
        {hasRole(['admin', 'manager']) && !isMyOrders && (
          <Button asChild>
            <Link to="/admin/orders/create">
              <Plus className="mr-2 h-4 w-4" />
              Создать заказ
            </Link>
          </Button>
        )}
      </div>

      {/* Фильтры */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск заказов..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: RepairOrderStatus | 'all') => setStatusFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="new">Новые</SelectItem>
                <SelectItem value="diagnosing">Диагностика</SelectItem>
                <SelectItem value="waiting_for_parts">Ожидает запчасти</SelectItem>
                <SelectItem value="in_repair">В ремонте</SelectItem>
                <SelectItem value="testing">Тестирование</SelectItem>
                <SelectItem value="completed">Завершенные</SelectItem>
                <SelectItem value="cancelled">Отмененные</SelectItem>
                <SelectItem value="returned">Возвращенные</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={(value: RepairOrderPriority | 'all') => setPriorityFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по приоритету" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все приоритеты</SelectItem>
                <SelectItem value="low">Низкий</SelectItem>
                <SelectItem value="medium">Средний</SelectItem>
                <SelectItem value="high">Высокий</SelectItem>
                <SelectItem value="urgent">Срочный</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedOrders.length > 0 && hasRole(['admin', 'manager']) && !isMyOrders && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedOrders.length} заказов
              </p>
              <div className="flex gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Удалить
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Удаление заказов</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedOrders.length} заказов?
                        Это действие нельзя отменить.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleBulkAction('delete')}>
                        Удалить
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Таблица заказов */}
      <Card>
        <CardHeader>
          <CardTitle>Список заказов</CardTitle>
          <CardDescription>
            Всего: {orders.length} заказов | Показано: {filteredOrders.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Номер</th>
                  <th className="p-3 text-left font-semibold">Клиент</th>
                  <th className="p-3 text-left font-semibold">Устройство</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Приоритет</th>
                  <th className="p-3 text-left font-semibold">Ответственный</th>
                  <th className="p-3 text-left font-semibold">Стоимость</th>
                  <th className="p-3 text-left font-semibold">Создан</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr 
                      key={order.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedOrders.includes(order.id)}
                          onChange={() => toggleSelectOrder(order.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3 font-medium">{order.orderNumber}</td>
                      <td className="p-3">{order.client.firstName} {order.client.lastName}</td>
                      <td className="p-3">{order.device.brand} {order.device.model}</td>
                      <td className="p-3">{getStatusBadge(order.status)}</td>
                      <td className="p-3">{getPriorityBadge(order.priority)}</td>
                      <td className="p-3">
                        {order.assignedTechnician ? (
                          <div className="flex items-center gap-2">
                            <span>{order.assignedTechnician.firstName} {order.assignedTechnician.lastName}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Не назначен</span>
                        )}
                      </td>
                      <td className="p-3">{formatCurrency(order.totalCost)}</td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="p-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Действия</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link to={`/admin/orders/${order.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {(hasRole(['admin', 'manager']) || (isMyOrders && user?.id === order.assignedTechnicianId)) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/orders/${order.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Редактировать
                                  </Link>
                                </DropdownMenuItem>
                              </>
                            )}
                            {hasRole(['admin', 'manager']) && !isMyOrders && (
                              <>
                                <DropdownMenuSeparator />
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <DropdownMenuItem className="text-destructive focus:text-destructive">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Удалить
                                    </DropdownMenuItem>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Удаление заказа</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить заказ {order.orderNumber}?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteOrder(order.id)}>
                                        Удалить
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="p-6 text-center text-muted-foreground">
                      Заказы не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default RepairOrdersPage
