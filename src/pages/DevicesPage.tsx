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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, Laptop, Desktop, Monitor, Printer, Server, Tablet, Smartphone, CheckCircle, XCircle, Clock, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getDevices, deleteDevice, Device, DeviceType, DeviceStatus } from '@/services/api'

const DevicesPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [devices, setDevices] = useState<Device[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<DeviceType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | 'all'>('all')
  const [selectedDevices, setSelectedDevices] = useState<string[]>([])

  useEffect(() => {
    fetchDevices()
  }, [])

  const fetchDevices = async () => {
    try {
      setIsLoading(true)
      const data = await getDevices()
      setDevices(data)
    } catch (error) {
      console.error('Ошибка загрузки устройств:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить устройства',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteDevice = async (id: string) => {
    try {
      const success = await deleteDevice(id)
      if (success) {
        setDevices(devices.filter(device => device.id !== id))
        toast({
          title: 'Успех',
          description: 'Устройство удалено',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления устройства:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить устройство',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedDevices.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы одно устройство',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedDevices.map(id => deleteDevice(id))
      )
      if (results.every(r => r)) {
        setDevices(devices.filter(device => !selectedDevices.includes(device.id)))
        setSelectedDevices([])
        toast({
          title: 'Успех',
          description: `${selectedDevices.length} устройств удалено`,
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

  const toggleSelectDevice = (id: string) => {
    setSelectedDevices(prev => 
      prev.includes(id) ? prev.filter(deviceId => deviceId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedDevices.length === filteredDevices.length) {
      setSelectedDevices([])
    } else {
      setSelectedDevices(filteredDevices.map(device => device.id))
    }
  }

  const getTypeIcon = (type: DeviceType) => {
    const iconMap: Record<DeviceType, React.ReactNode> = {
      desktop: <Desktop className="h-4 w-4" />,
      laptop: <Laptop className="h-4 w-4" />,
      monitor: <Monitor className="h-4 w-4" />,
      printer: <Printer className="h-4 w-4" />,
      server: <Server className="h-4 w-4" />,
      tablet: <Tablet className="h-4 w-4" />,
      phone: <Smartphone className="h-4 w-4" />,
      other: <Desktop className="h-4 w-4" />,
    }
    return iconMap[type] || <Desktop className="h-4 w-4" />
  }

  const getTypeLabel = (type: DeviceType) => {
    const labelMap: Record<DeviceType, string> = {
      desktop: 'Компьютер',
      laptop: 'Ноутбук',
      monitor: 'Монитор',
      printer: 'Принтер',
      server: 'Сервер',
      tablet: 'Планшет',
      phone: 'Телефон',
      other: 'Другое',
    }
    return labelMap[type] || type
  }

  const getStatusBadge = (status: DeviceStatus) => {
    const statusConfig: Record<DeviceStatus, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      working: { label: 'Работает', variant: 'default' },
      broken: { label: 'Сломан', variant: 'destructive' },
      in_repair: { label: 'В ремонте', variant: 'secondary' },
      retired: { label: 'Списан', variant: 'outline' },
    }
    return <Badge variant={statusConfig[status].variant}>{statusConfig[status].label}</Badge>
  }

  const filteredDevices = devices.filter(device => {
    const matchesSearch = searchQuery === '' || 
      device.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.client.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.client.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.description?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = typeFilter === 'all' || device.type === typeFilter
    const matchesStatus = statusFilter === 'all' || device.status === statusFilter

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
          <h1 className="text-3xl font-bold tracking-tight">Устройства</h1>
          <p className="text-muted-foreground">
            Управление устройствами клиентов
          </p>
        </div>
        
        {hasRole(['admin', 'manager', 'technician']) && (
          <Button asChild>
            <Link to="/admin/devices/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить устройство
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
                placeholder="Поиск устройств..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={(value: DeviceType | 'all') => setTypeFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по типу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все типы</SelectItem>
                <SelectItem value="desktop">Компьютеры</SelectItem>
                <SelectItem value="laptop">Ноутбуки</SelectItem>
                <SelectItem value="monitor">Мониторы</SelectItem>
                <SelectItem value="printer">Принтеры</SelectItem>
                <SelectItem value="server">Серверы</SelectItem>
                <SelectItem value="tablet">Планшеты</SelectItem>
                <SelectItem value="phone">Телефоны</SelectItem>
                <SelectItem value="other">Другое</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value: DeviceStatus | 'all') => setStatusFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="working">Работает</SelectItem>
                <SelectItem value="broken">Сломан</SelectItem>
                <SelectItem value="in_repair">В ремонте</SelectItem>
                <SelectItem value="retired">Списан</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedDevices.length > 0 && hasRole(['admin', 'manager']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedDevices.length} устройств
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
                      <AlertDialogTitle>Удаление устройств</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedDevices.length} устройств?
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

      {/* Таблица устройств */}
      <Card>
        <CardHeader>
          <CardTitle>Список устройств</CardTitle>
          <CardDescription>
            Всего: {devices.length} устройств | Показано: {filteredDevices.length}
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
                      checked={selectedDevices.length === filteredDevices.length && filteredDevices.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Серийный номер</th>
                  <th className="p-3 text-left font-semibold">Тип</th>
                  <th className="p-3 text-left font-semibold">Модель</th>
                  <th className="p-3 text-left font-semibold">Клиент</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Дата покупки</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.length > 0 ? (
                  filteredDevices.map((device) => (
                    <tr 
                      key={device.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedDevices.includes(device.id)}
                          onChange={() => toggleSelectDevice(device.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3 font-medium">{device.serialNumber}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(device.type)}
                          <span>{getTypeLabel(device.type)}</span>
                        </div>
                      </td>
                      <td className="p-3">{device.brand} {device.model}</td>
                      <td className="p-3">{device.client.firstName} {device.client.lastName}</td>
                      <td className="p-3">{getStatusBadge(device.status)}</td>
                      <td className="p-3 text-muted-foreground">
                        {device.purchaseDate ? new Date(device.purchaseDate).toLocaleDateString('ru-RU') : 'Не указано'}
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
                              <Link to={`/admin/devices/${device.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager', 'technician']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/devices/${device.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Редактировать
                                  </Link>
                                </DropdownMenuItem>
                              </>
                            )}
                            {hasRole(['admin', 'manager']) && (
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
                                      <AlertDialogTitle>Удаление устройства</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить устройство {device.brand} {device.model} ({device.serialNumber})?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteDevice(device.id)}>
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
                    <td colSpan={8} className="p-6 text-center text-muted-foreground">
                      Устройства не найдены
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

export default DevicesPage
