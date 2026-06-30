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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, Package, AlertTriangle, Cpu, MemoryStick, HardDrive, Monitor, Mouse, Keyboard, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getParts, deletePart, Part, PartCategory } from '@/services/api'

const PartsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [parts, setParts] = useState<Part[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<PartCategory | 'all'>('all')
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'in_stock' | 'out_of_stock'>('all')
  const [selectedParts, setSelectedParts] = useState<string[]>([])

  useEffect(() => {
    fetchParts()
  }, [])

  const fetchParts = async () => {
    try {
      setIsLoading(true)
      const data = await getParts()
      setParts(data)
    } catch (error) {
      console.error('Ошибка загрузки комплектующих:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить комплектующие',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeletePart = async (id: string) => {
    try {
      const success = await deletePart(id)
      if (success) {
        setParts(parts.filter(part => part.id !== id))
        toast({
          title: 'Успех',
          description: 'Комплектующее удалено',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления комплектующего:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить комплектующее',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedParts.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы одно комплектующее',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedParts.map(id => deletePart(id))
      )
      if (results.every(r => r)) {
        setParts(parts.filter(part => !selectedParts.includes(part.id)))
        setSelectedParts([])
        toast({
          title: 'Успех',
          description: `${selectedParts.length} комплектующих удалено`,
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

  const toggleSelectPart = (id: string) => {
    setSelectedParts(prev => 
      prev.includes(id) ? prev.filter(partId => partId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedParts.length === filteredParts.length) {
      setSelectedParts([])
    } else {
      setSelectedParts(filteredParts.map(part => part.id))
    }
  }

  const getCategoryIcon = (category: PartCategory) => {
    const iconMap: Record<PartCategory, React.ReactNode> = {
      motherboard: <Monitor className="h-4 w-4" />,
      cpu: <Cpu className="h-4 w-4" />,
      ram: <MemoryStick className="h-4 w-4" />,
      storage: <HardDrive className="h-4 w-4" />,
      gpu: <Monitor className="h-4 w-4" />,
      psu: <Package className="h-4 w-4" />,
      cooling: <AlertTriangle className="h-4 w-4" />,
      case: <Package className="h-4 w-4" />,
      display: <Monitor className="h-4 w-4" />,
      keyboard: <Keyboard className="h-4 w-4" />,
      mouse: <Mouse className="h-4 w-4" />,
      other: <Package className="h-4 w-4" />,
    }
    return iconMap[category] || <Package className="h-4 w-4" />
  }

  const getCategoryLabel = (category: PartCategory) => {
    const labelMap: Record<PartCategory, string> = {
      motherboard: 'Материнская плата',
      cpu: 'Процессор',
      ram: 'Оперативная память',
      storage: 'Накопитель',
      gpu: 'Видеокарта',
      psu: 'Блок питания',
      cooling: 'Охлаждение',
      case: 'Корпус',
      display: 'Дисплей',
      keyboard: 'Клавиатура',
      mouse: 'Мышь',
      other: 'Другое',
    }
    return labelMap[category] || category
  }

  const getStockBadge = (quantity: number, minQuantity: number) => {
    if (quantity <= 0) {
      return <Badge variant="destructive">Нет в наличии</Badge>
    } else if (quantity <= minQuantity) {
      return <Badge variant="secondary" className="bg-orange-500">Мало</Badge>
    } else if (quantity <= minQuantity * 2) {
      return <Badge variant="outline">Средний запас</Badge>
    } else {
      return <Badge variant="default" className="bg-green-500">В наличии</Badge>
    }
  }

  const filteredParts = parts.filter(part => {
    const matchesSearch = searchQuery === '' || 
      part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.description?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = categoryFilter === 'all' || part.category === categoryFilter
    
    let matchesStock = true
    if (stockFilter === 'low') {
      matchesStock = part.quantity <= part.minQuantity
    } else if (stockFilter === 'in_stock') {
      matchesStock = part.quantity > 0
    } else if (stockFilter === 'out_of_stock') {
      matchesStock = part.quantity <= 0
    }

    return matchesSearch && matchesCategory && matchesStock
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
          <h1 className="text-3xl font-bold tracking-tight">Комплектующие</h1>
          <p className="text-muted-foreground">
            Управление запасами комплектующих
          </p>
        </div>
        
        {hasRole(['admin', 'manager']) && (
          <Button asChild>
            <Link to="/admin/parts/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить комплектующее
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
                placeholder="Поиск комплектующих..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={(value: PartCategory | 'all') => setCategoryFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по категории" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все категории</SelectItem>
                <SelectItem value="motherboard">Материнские платы</SelectItem>
                <SelectItem value="cpu">Процессоры</SelectItem>
                <SelectItem value="ram">Оперативная память</SelectItem>
                <SelectItem value="storage">Накопители</SelectItem>
                <SelectItem value="gpu">Видеокарты</SelectItem>
                <SelectItem value="psu">Блоки питания</SelectItem>
                <SelectItem value="cooling">Охлаждение</SelectItem>
                <SelectItem value="case">Корпуса</SelectItem>
                <SelectItem value="display">Дисплеи</SelectItem>
                <SelectItem value="keyboard">Клавиатуры</SelectItem>
                <SelectItem value="mouse">Мыши</SelectItem>
                <SelectItem value="other">Другое</SelectItem>
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={(value: 'all' | 'low' | 'in_stock' | 'out_of_stock') => setStockFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по наличию" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                <SelectItem value="in_stock">В наличии</SelectItem>
                <SelectItem value="low">Малый запас</SelectItem>
                <SelectItem value="out_of_stock">Нет в наличии</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedParts.length > 0 && hasRole(['admin', 'manager']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedParts.length} комплектующих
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
                      <AlertDialogTitle>Удаление комплектующих</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedParts.length} комплектующих?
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

      {/* Таблица комплектующих */}
      <Card>
        <CardHeader>
          <CardTitle>Список комплектующих</CardTitle>
          <CardDescription>
            Всего: {parts.length} позиций | Показано: {filteredParts.length}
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
                      checked={selectedParts.length === filteredParts.length && filteredParts.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Наименование</th>
                  <th className="p-3 text-left font-semibold">Артикул</th>
                  <th className="p-3 text-left font-semibold">Категория</th>
                  <th className="p-3 text-left font-semibold">Производитель</th>
                  <th className="p-3 text-left font-semibold">Цена</th>
                  <th className="p-3 text-left font-semibold">Количество</th>
                  <th className="p-3 text-left font-semibold">Мин. запас</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredParts.length > 0 ? (
                  filteredParts.map((part) => (
                    <tr 
                      key={part.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedParts.includes(part.id)}
                          onChange={() => toggleSelectPart(part.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(part.category)}
                          <span className="font-medium">{part.name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{part.partNumber}</td>
                      <td className="p-3">{getCategoryLabel(part.category)}</td>
                      <td className="p-3">{part.manufacturer}</td>
                      <td className="p-3">{formatCurrency(part.price)}</td>
                      <td className="p-3">{part.quantity}</td>
                      <td className="p-3">{part.minQuantity}</td>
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
                              <Link to={`/admin/parts/${part.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/parts/${part.id}/edit`}>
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
                                      <AlertDialogTitle>Удаление комплектующего</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить {part.name} ({part.partNumber})?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeletePart(part.id)}>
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
                      Комплектующие не найдены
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

export default PartsPage
