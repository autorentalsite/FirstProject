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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, Building, Phone, Mail, Globe, Star, User, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getSuppliers, deleteSupplier, Supplier } from '@/services/api'

const SuppliersPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [ratingFilter, setRatingFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([])

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      setIsLoading(true)
      const data = await getSuppliers()
      setSuppliers(data)
    } catch (error) {
      console.error('Ошибка загрузки поставщиков:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить поставщиков',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteSupplier = async (id: string) => {
    try {
      const success = await deleteSupplier(id)
      if (success) {
        setSuppliers(suppliers.filter(supplier => supplier.id !== id))
        toast({
          title: 'Успех',
          description: 'Поставщик удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления поставщика:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить поставщика',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedSuppliers.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы одного поставщика',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedSuppliers.map(id => deleteSupplier(id))
      )
      if (results.every(r => r)) {
        setSuppliers(suppliers.filter(supplier => !selectedSuppliers.includes(supplier.id)))
        setSelectedSuppliers([])
        toast({
          title: 'Успех',
          description: `${selectedSuppliers.length} поставщиков удалено`,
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

  const toggleSelectSupplier = (id: string) => {
    setSelectedSuppliers(prev => 
      prev.includes(id) ? prev.filter(supplierId => supplierId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedSuppliers.length === filteredSuppliers.length) {
      setSelectedSuppliers([])
    } else {
      setSelectedSuppliers(filteredSuppliers.map(supplier => supplier.id))
    }
  }

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge variant="default" className="bg-green-500">Активен</Badge>
    ) : (
      <Badge variant="secondary" className="bg-red-500">Неактивен</Badge>
    )
  }

  const getRatingBadge = (rating: number) => {
    if (rating >= 4.5) {
      return <Badge variant="default" className="bg-green-500">Отлично</Badge>
    } else if (rating >= 3.5) {
      return <Badge variant="secondary" className="bg-blue-500">Хорошо</Badge>
    } else if (rating >= 2.5) {
      return <Badge variant="outline" className="bg-yellow-500">Средне</Badge>
    } else {
      return <Badge variant="destructive" className="bg-red-500">Плохо</Badge>
    }
  }

  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = searchQuery === '' || 
      supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.phone.includes(searchQuery) ||
      supplier.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.address.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && supplier.isActive) || 
      (statusFilter === 'inactive' && !supplier.isActive)

    let matchesRating = true
    if (ratingFilter === 'high') {
      matchesRating = supplier.rating >= 4.5
    } else if (ratingFilter === 'medium') {
      matchesRating = supplier.rating >= 3.5 && supplier.rating < 4.5
    } else if (ratingFilter === 'low') {
      matchesRating = supplier.rating < 3.5
    }

    return matchesSearch && matchesStatus && matchesRating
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
          <h1 className="text-3xl font-bold tracking-tight">Поставщики</h1>
          <p className="text-muted-foreground">
            Управление поставщиками комплектующих
          </p>
        </div>
        
        {hasRole(['admin', 'manager']) && (
          <Button asChild>
            <Link to="/admin/suppliers/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить поставщика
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
                placeholder="Поиск поставщиков..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: 'all' | 'active' | 'inactive') => setStatusFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по статусу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                <SelectItem value="active">Активные</SelectItem>
                <SelectItem value="inactive">Неактивные</SelectItem>
              </SelectContent>
            </Select>
            <Select value={ratingFilter} onValueChange={(value: 'all' | 'high' | 'medium' | 'low') => setRatingFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по рейтингу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все рейтинги</SelectItem>
                <SelectItem value="high">Высокий (4.5+)</SelectItem>
                <SelectItem value="medium">Средний (3.5-4.5)</SelectItem>
                <SelectItem value="low">Низкий (&lt;3.5)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedSuppliers.length > 0 && hasRole(['admin', 'manager']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedSuppliers.length} поставщиков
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
                      <AlertDialogTitle>Удаление поставщиков</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedSuppliers.length} поставщиков?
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

      {/* Таблица поставщиков */}
      <Card>
        <CardHeader>
          <CardTitle>Список поставщиков</CardTitle>
          <CardDescription>
            Всего: {suppliers.length} поставщиков | Показано: {filteredSuppliers.length}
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
                      checked={selectedSuppliers.length === filteredSuppliers.length && filteredSuppliers.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Название</th>
                  <th className="p-3 text-left font-semibold">Контактное лицо</th>
                  <th className="p-3 text-left font-semibold">Телефон</th>
                  <th className="p-3 text-left font-semibold">Email</th>
                  <th className="p-3 text-left font-semibold">Рейтинг</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map((supplier) => (
                    <tr 
                      key={supplier.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedSuppliers.includes(supplier.id)}
                          onChange={() => toggleSelectSupplier(supplier.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          <span className="font-medium">{supplier.name}</span>
                        </div>
                      </td>
                      <td className="p-3">{supplier.contactPerson}</td>
                      <td className="p-3">{supplier.phone}</td>
                      <td className="p-3">{supplier.email}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span>{supplier.rating.toFixed(1)}</span>
                          {getRatingBadge(supplier.rating)}
                        </div>
                      </td>
                      <td className="p-3">{getStatusBadge(supplier.isActive)}</td>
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
                              <Link to={`/admin/suppliers/${supplier.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/suppliers/${supplier.id}/edit`}>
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
                                      <AlertDialogTitle>Удаление поставщика</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить поставщика {supplier.name}?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteSupplier(supplier.id)}>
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
                      Поставщики не найдены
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

export default SuppliersPage
