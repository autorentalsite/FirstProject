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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, BarChart3, FileText, Download, Calendar, User, Settings, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getReports, deleteReport, Report, ReportType, ReportStatus } from '@/services/api'

const ReportsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [reports, setReports] = useState<Report[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<ReportType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all')
  const [selectedReports, setSelectedReports] = useState<string[]>([])

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      setIsLoading(true)
      const data = await getReports()
      setReports(data)
    } catch (error) {
      console.error('Ошибка загрузки отчетов:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить отчеты',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteReport = async (id: string) => {
    try {
      const success = await deleteReport(id)
      if (success) {
        setReports(reports.filter(report => report.id !== id))
        toast({
          title: 'Успех',
          description: 'Отчет удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления отчета:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить отчет',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedReports.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы один отчет',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedReports.map(id => deleteReport(id))
      )
      if (results.every(r => r)) {
        setReports(reports.filter(report => !selectedReports.includes(report.id)))
        setSelectedReports([])
        toast({
          title: 'Успех',
          description: `${selectedReports.length} отчетов удалено`,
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

  const toggleSelectReport = (id: string) => {
    setSelectedReports(prev => 
      prev.includes(id) ? prev.filter(reportId => reportId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedReports.length === filteredReports.length) {
      setSelectedReports([])
    } else {
      setSelectedReports(filteredReports.map(report => report.id))
    }
  }

  const getTypeLabel = (type: ReportType) => {
    const labelMap: Record<ReportType, string> = {
      daily_orders: 'Ежедневные заказы',
      monthly_revenue: 'Месячная выручка',
      technician_performance: 'Производительность техников',
      inventory: 'Инвентарь',
      customer_satisfaction: 'Удовлетворенность клиентов',
      expenses: 'Расходы',
      custom: 'Пользовательский',
    }
    return labelMap[type] || type
  }

  const getStatusBadge = (status: ReportStatus) => {
    const statusConfig: Record<ReportStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      pending: { label: 'В ожидании', variant: 'secondary' },
      generating: { label: 'Генерируется', variant: 'outline' },
      completed: { label: 'Завершен', variant: 'default' },
      failed: { label: 'Ошибка', variant: 'destructive' },
    }
    return <Badge variant={statusConfig[status].variant}>{statusConfig[status].label}</Badge>
  }

  const filteredReports = reports.filter(report => {
    const matchesSearch = searchQuery === '' || 
      report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.generatedBy.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.generatedBy.lastName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = typeFilter === 'all' || report.type === typeFilter
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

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
          <h1 className="text-3xl font-bold tracking-tight">Отчеты</h1>
          <p className="text-muted-foreground">
            Генерация и управление отчетами
          </p>
        </div>
        
        {hasRole(['admin', 'manager', 'accountant']) && (
          <Button asChild>
            <Link to="/admin/reports/create">
              <Plus className="mr-2 h-4 w-4" />
              Создать отчет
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
                placeholder="Поиск отчетов..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={(value: ReportType | 'all') => setTypeFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по типу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все типы</SelectItem>
                <SelectItem value="daily_orders">Ежедневные заказы</SelectItem>
                <SelectItem value="monthly_revenue">Месячная выручка</SelectItem>
                <SelectItem value="technician_performance">Производительность техников</SelectItem>
                <SelectItem value="inventory">Инвентарь</SelectItem>
                <SelectItem value="customer_satisfaction">Удовлетворенность клиентов</SelectItem>
                <SelectItem value="expenses">Расходы</SelectItem>
                <SelectItem value="custom">Пользовательский</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value: ReportStatus | 'all') => setStatusFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="pending">В ожидании</SelectItem>
                <SelectItem value="generating">Генерируется</SelectItem>
                <SelectItem value="completed">Завершен</SelectItem>
                <SelectItem value="failed">Ошибка</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedReports.length > 0 && hasRole(['admin']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedReports.length} отчетов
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
                      <AlertDialogTitle>Удаление отчетов</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedReports.length} отчетов?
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

      {/* Таблица отчетов */}
      <Card>
        <CardHeader>
          <CardTitle>Список отчетов</CardTitle>
          <CardDescription>
            Всего: {reports.length} отчетов | Показано: {filteredReports.length}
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
                      checked={selectedReports.length === filteredReports.length && filteredReports.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Название</th>
                  <th className="p-3 text-left font-semibold">Тип</th>
                  <th className="p-3 text-left font-semibold">Создан</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Дата генерации</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <tr 
                      key={report.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedReports.includes(report.id)}
                          onChange={() => toggleSelectReport(report.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3 font-medium">{report.name}</td>
                      <td className="p-3">{getTypeLabel(report.type)}</td>
                      <td className="p-3">{report.generatedBy.firstName} {report.generatedBy.lastName}</td>
                      <td className="p-3">{getStatusBadge(report.status)}</td>
                      <td className="p-3 text-muted-foreground">
                        {report.generatedAt ? new Date(report.generatedAt).toLocaleDateString('ru-RU') : 'Не сгенерирован'}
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
                              <Link to={`/admin/reports/${report.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager', 'accountant']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/reports/${report.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Редактировать
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/reports/${report.id}/download`}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Скачать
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
                                      <AlertDialogTitle>Удаление отчета</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить отчет {report.name}?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteReport(report.id)}>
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
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Отчеты не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Быстрые шаблоны отчетов */}
      {hasRole(['admin', 'manager', 'accountant']) && (
        <Card>
          <CardHeader>
            <CardTitle>Шаблоны отчетов</CardTitle>
            <CardDescription>Быстрая генерация стандартных отчетов</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                { 
                  title: 'Ежедневный отчет', 
                  description: 'Отчет по заказам за сегодня', 
                  type: 'daily_orders',
                  icon: <Calendar className="h-6 w-6" />,
                },
                { 
                  title: 'Недельный отчет', 
                  description: 'Отчет по заказам за неделю', 
                  type: 'monthly_revenue',
                  icon: <BarChart3 className="h-6 w-6" />,
                },
                { 
                  title: 'Производительность', 
                  description: 'Отчет по техникам', 
                  type: 'technician_performance',
                  icon: <User className="h-6 w-6" />,
                },
                { 
                  title: 'Инвентарь', 
                  description: 'Отчет по запасам', 
                  type: 'inventory',
                  icon: <Settings className="h-6 w-6" />,
                },
              ].map((template) => (
                <Card 
                  key={template.type}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => {
                    // В реальном приложении здесь будет генерация отчета
                    toast({
                      title: 'Генерация отчета',
                      description: `Начата генерация отчета: ${template.title}`,
                    })
                  }}
                >
                  <CardContent className="p-6 text-center">
                    <div className="flex justify-center mb-4">
                      {template.icon}
                    </div>
                    <h3 className="font-medium mb-2">{template.title}</h3>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}

export default ReportsPage
