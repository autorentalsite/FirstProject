import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { History, User, Clock, Search, Filter, Database, Eye, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { getAuditLogs, AuditLog, AuditAction } from '@/services/api'

const AuditLogsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [actionFilter, setActionFilter] = useState<AuditAction | 'all'>('all')
  const [entityFilter, setEntityFilter] = useState<'all' | string>('all')
  const [userFilter, setUserFilter] = useState<'all' | string>('all')

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async () => {
    try {
      setIsLoading(true)
      const data = await getAuditLogs()
      setLogs(data)
    } catch (error) {
      console.error('Ошибка загрузки журнала:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить журнал действий',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getActionLabel = (action: AuditAction) => {
    const labelMap: Record<AuditAction, string> = {
      create: 'Создание',
      read: 'Чтение',
      update: 'Обновление',
      delete: 'Удаление',
      login: 'Вход',
      logout: 'Выход',
      export: 'Экспорт',
      import: 'Импорт',
    }
    return labelMap[action] || action
  }

  const getActionBadge = (action: AuditAction) => {
    const actionConfig: Record<AuditAction, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      create: { label: 'Создание', variant: 'default' },
      read: { label: 'Чтение', variant: 'outline' },
      update: { label: 'Обновление', variant: 'secondary' },
      delete: { label: 'Удаление', variant: 'destructive' },
      login: { label: 'Вход', variant: 'default' },
      logout: { label: 'Выход', variant: 'secondary' },
      export: { label: 'Экспорт', variant: 'outline' },
      import: { label: 'Импорт', variant: 'outline' },
    }
    return <Badge variant={actionConfig[action].variant}>{actionConfig[action].label}</Badge>
  }

  const getEntityLabel = (entityType: string) => {
    const labelMap: Record<string, string> = {
      user: 'Пользователь',
      repair_order: 'Заказ',
      device: 'Устройство',
      part: 'Комплектующее',
      supplier: 'Поставщик',
      service: 'Услуга',
      payment: 'Платеж',
      report: 'Отчет',
      system_setting: 'Настройка',
    }
    return labelMap[entityType] || entityType
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchQuery === '' || 
      log.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesAction = actionFilter === 'all' || log.action === actionFilter
    const matchesEntity = entityFilter === 'all' || log.entityType === entityFilter
    const matchesUser = userFilter === 'all' || log.userId === userFilter

    return matchesSearch && matchesAction && matchesEntity && matchesUser
  })

  // Получаем уникальные значения для фильтров
  const uniqueEntities = ['all', ...new Set(logs.map(log => log.entityType))]
  const uniqueUsers = ['all', ...new Set(logs.map(log => log.userId))]

  const getUserName = (userId: string) => {
    const log = logs.find(l => l.userId === userId)
    return log ? `${log.user.firstName} ${log.user.lastName}` : userId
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
          <h1 className="text-3xl font-bold tracking-tight">Журнал действий</h1>
          <p className="text-muted-foreground">
            История изменений в системе
          </p>
        </div>
        
        {hasRole(['admin']) && (
          <Button variant="outline" onClick={fetchLogs}>
            <History className="mr-2 h-4 w-4" />
            Обновить журнал
          </Button>
        )}
      </div>

      {/* Фильтры */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск в журнале..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={(value: AuditAction | 'all') => setActionFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по действию" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все действия</SelectItem>
                <SelectItem value="create">Создание</SelectItem>
                <SelectItem value="read">Чтение</SelectItem>
                <SelectItem value="update">Обновление</SelectItem>
                <SelectItem value="delete">Удаление</SelectItem>
                <SelectItem value="login">Вход</SelectItem>
                <SelectItem value="logout">Выход</SelectItem>
                <SelectItem value="export">Экспорт</SelectItem>
                <SelectItem value="import">Импорт</SelectItem>
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={(value: 'all' | string) => setEntityFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по сущности" />
              </SelectTrigger>
              <SelectContent>
                {uniqueEntities.map(entity => (
                  <SelectItem key={entity} value={entity}>
                    {entity === 'all' ? 'Все сущности' : getEntityLabel(entity)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={userFilter} onValueChange={(value: 'all' | string) => setUserFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по пользователю" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все пользователи</SelectItem>
                {uniqueUsers.map(userId => (
                  <SelectItem key={userId} value={userId}>
                    {getUserName(userId)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Статистика */}
      <Card>
        <CardHeader>
          <CardTitle>Статистика журнала</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Всего записей</p>
              <p className="text-2xl font-bold">{logs.length}</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Создано</p>
              <p className="text-2xl font-bold">{logs.filter(l => l.action === 'create').length}</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Изменено</p>
              <p className="text-2xl font-bold">{logs.filter(l => l.action === 'update').length}</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Удалено</p>
              <p className="text-2xl font-bold">{logs.filter(l => l.action === 'delete').length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Таблица журнала */}
      <Card>
        <CardHeader>
          <CardTitle>Журнал действий</CardTitle>
          <CardDescription>
            Всего: {logs.length} записей | Показано: {filteredLogs.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left font-semibold">Дата</th>
                  <th className="p-3 text-left font-semibold">Пользователь</th>
                  <th className="p-3 text-left font-semibold">Действие</th>
                  <th className="p-3 text-left font-semibold">Сущность</th>
                  <th className="p-3 text-left font-semibold">ID сущности</th>
                  <th className="p-3 text-left font-semibold">Изменения</th>
                  <th className="p-3 text-left font-semibold">IP адрес</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr 
                      key={log.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3 text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString('ru-RU')}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{log.user.firstName} {log.user.lastName}</span>
                        </div>
                      </td>
                      <td className="p-3">{getActionBadge(log.action)}</td>
                      <td className="p-3">{getEntityLabel(log.entityType)}</td>
                      <td className="p-3 text-muted-foreground">{log.entityId.slice(0, 8)}...</td>
                      <td className="p-3">
                        {log.oldValues && Object.keys(log.oldValues).length > 0 && (
                          <div className="text-xs">
                            <p className="text-muted-foreground">Было:</p>
                            <pre className="text-muted-foreground">{JSON.stringify(log.oldValues, null, 2)}</pre>
                          </div>
                        )}
                        {log.newValues && Object.keys(log.newValues).length > 0 && (
                          <div className="text-xs mt-1">
                            <p className="text-muted-foreground">Стало:</p>
                            <pre className="text-muted-foreground">{JSON.stringify(log.newValues, null, 2)}</pre>
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground">{log.ipAddress || 'Не указан'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Записи не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Экспорт журнала */}
      {hasRole(['admin']) && (
        <Card>
          <CardHeader>
            <CardTitle>Экспорт журнала</CardTitle>
            <CardDescription>Экспорт данных журнала в различные форматы</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Экспорт в CSV
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Экспорт в Excel
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Экспорт в PDF
              </Button>
              <Button variant="outline">
                <Trash2 className="mr-2 h-4 w-4" />
                Очистить журнал
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}

export default AuditLogsPage

// Иконка для скачивания
const Download = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
)
