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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, CreditCard, Calendar, User, DollarSign, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getPayments, deletePayment, Payment, PaymentMethod, PaymentStatus } from '@/services/api'

const PaymentsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [payments, setPayments] = useState<Payment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'all'>('all')
  const [selectedPayments, setSelectedPayments] = useState<string[]>([])

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      setIsLoading(true)
      const data = await getPayments()
      setPayments(data)
    } catch (error) {
      console.error('Ошибка загрузки платежей:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить платежи',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeletePayment = async (id: string) => {
    try {
      const success = await deletePayment(id)
      if (success) {
        setPayments(payments.filter(payment => payment.id !== id))
        toast({
          title: 'Успех',
          description: 'Платеж удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления платежа:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить платеж',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedPayments.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы один платеж',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedPayments.map(id => deletePayment(id))
      )
      if (results.every(r => r)) {
        setPayments(payments.filter(payment => !selectedPayments.includes(payment.id)))
        setSelectedPayments([])
        toast({
          title: 'Успех',
          description: `${selectedPayments.length} платежей удалено`,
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

  const toggleSelectPayment = (id: string) => {
    setSelectedPayments(prev => 
      prev.includes(id) ? prev.filter(paymentId => paymentId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedPayments.length === filteredPayments.length) {
      setSelectedPayments([])
    } else {
      setSelectedPayments(filteredPayments.map(payment => payment.id))
    }
  }

  const getMethodBadge = (method: PaymentMethod) => {
    const methodConfig: Record<PaymentMethod, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      cash: { label: 'Наличные', variant: 'default' },
      card: { label: 'Карта', variant: 'secondary' },
      bank_transfer: { label: 'Банковский перевод', variant: 'outline' },
      online: { label: 'Онлайн', variant: 'outline' },
      other: { label: 'Другое', variant: 'outline' },
    }
    return <Badge variant={methodConfig[method].variant}>{methodConfig[method].label}</Badge>
  }

  const getStatusBadge = (status: PaymentStatus) => {
    const statusConfig: Record<PaymentStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      pending: { label: 'В ожидании', variant: 'secondary' },
      completed: { label: 'Завершен', variant: 'default' },
      failed: { label: 'Неудачный', variant: 'destructive' },
      refunded: { label: 'Возвращен', variant: 'outline' },
    }
    return <Badge variant={statusConfig[status].variant}>{statusConfig[status].label}</Badge>
  }

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = searchQuery === '' || 
      payment.order?.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.transactionReference?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesMethod = methodFilter === 'all' || payment.paymentMethod === methodFilter
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter

    return matchesSearch && matchesMethod && matchesStatus
  })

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Платежи</h1>
          <p className="text-muted-foreground">
            Управление платежами по заказам
          </p>
        </div>
        
        {hasRole(['admin', 'manager', 'accountant']) && (
          <Button asChild>
            <Link to="/admin/payments/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить платеж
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
                placeholder="Поиск платежей..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={methodFilter} onValueChange={(value: PaymentMethod | 'all') => setMethodFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по способу оплаты" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все способы</SelectItem>
                <SelectItem value="cash">Наличные</SelectItem>
                <SelectItem value="card">Карта</SelectItem>
                <SelectItem value="bank_transfer">Банковский перевод</SelectItem>
                <SelectItem value="online">Онлайн</SelectItem>
                <SelectItem value="other">Другое</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value: PaymentStatus | 'all') => setStatusFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="pending">В ожидании</SelectItem>
                <SelectItem value="completed">Завершен</SelectItem>
                <SelectItem value="failed">Неудачный</SelectItem>
                <SelectItem value="refunded">Возвращен</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedPayments.length > 0 && hasRole(['admin', 'accountant']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedPayments.length} платежей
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
                      <AlertDialogTitle>Удаление платежей</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedPayments.length} платежей?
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

      {/* Таблица платежей */}
      <Card>
        <CardHeader>
          <CardTitle>Список платежей</CardTitle>
          <CardDescription>
            Всего: {payments.length} платежей | Показано: {filteredPayments.length}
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
                      checked={selectedPayments.length === filteredPayments.length && filteredPayments.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Номер платежа</th>
                  <th className="p-3 text-left font-semibold">Заказ</th>
                  <th className="p-3 text-left font-semibold">Сумма</th>
                  <th className="p-3 text-left font-semibold">Способ оплаты</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Дата транзакции</th>
                  <th className="p-3 text-left font-semibold">Создан</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => (
                    <tr 
                      key={payment.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedPayments.includes(payment.id)}
                          onChange={() => toggleSelectPayment(payment.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3 font-medium">{payment.transactionReference || `PAY-${payment.id.slice(0, 8)}`}</td>
                      <td className="p-3">
                        {payment.order ? (
                          <Link 
                            to={`/admin/orders/${payment.order.id}`} 
                            className="text-primary hover:underline"
                          >
                            {payment.order.orderNumber}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Не указан</span>
                        )}
                      </td>
                      <td className="p-3">{formatCurrency(payment.amount)}</td>
                      <td className="p-3">{getMethodBadge(payment.paymentMethod)}</td>
                      <td className="p-3">{getStatusBadge(payment.status)}</td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(payment.transactionDate).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(payment.createdAt).toLocaleDateString('ru-RU')}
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
                              <Link to={`/admin/payments/${payment.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager', 'accountant']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/payments/${payment.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Редактировать
                                  </Link>
                                </DropdownMenuItem>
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
                                      <AlertDialogTitle>Удаление платежа</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить платеж {payment.transactionReference || payment.id}?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeletePayment(payment.id)}>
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
                    <td colSpan={9} className="p-6 text-center text-muted-foreground">
                      Платежи не найдены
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

export default PaymentsPage
