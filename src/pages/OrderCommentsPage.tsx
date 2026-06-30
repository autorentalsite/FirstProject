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
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, MessageSquare, User, Clock, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getOrderComments, deleteOrderComment, OrderComment } from '@/services/api'

const OrderCommentsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [comments, setComments] = useState<OrderComment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'internal' | 'external'>('all')
  const [selectedComments, setSelectedComments] = useState<string[]>([])

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      setIsLoading(true)
      const data = await getOrderComments()
      setComments(data)
    } catch (error) {
      console.error('Ошибка загрузки комментариев:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить комментарии',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteComment = async (id: string) => {
    try {
      const success = await deleteOrderComment(id)
      if (success) {
        setComments(comments.filter(comment => comment.id !== id))
        toast({
          title: 'Успех',
          description: 'Комментарий удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления комментария:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить комментарий',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'delete') => {
    if (selectedComments.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы один комментарий',
        variant: 'destructive',
      })
      return
    }

    try {
      const results = await Promise.all(
        selectedComments.map(id => deleteOrderComment(id))
      )
      if (results.every(r => r)) {
        setComments(comments.filter(comment => !selectedComments.includes(comment.id)))
        setSelectedComments([])
        toast({
          title: 'Успех',
          description: `${selectedComments.length} комментариев удалено`,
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

  const toggleSelectComment = (id: string) => {
    setSelectedComments(prev => 
      prev.includes(id) ? prev.filter(commentId => commentId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedComments.length === filteredComments.length) {
      setSelectedComments([])
    } else {
      setSelectedComments(filteredComments.map(comment => comment.id))
    }
  }

  const getTypeBadge = (isInternal: boolean) => {
    return isInternal ? (
      <Badge variant="secondary">Внутренний</Badge>
    ) : (
      <Badge variant="default">Внешний</Badge>
    )
  }

  const filteredComments = comments.filter(comment => {
    const matchesSearch = searchQuery === '' || 
      comment.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.user.lastName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = typeFilter === 'all' || 
      (typeFilter === 'internal' && comment.isInternal) || 
      (typeFilter === 'external' && !comment.isInternal)

    return matchesSearch && matchesType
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
          <h1 className="text-3xl font-bold tracking-tight">Комментарии к заказам</h1>
          <p className="text-muted-foreground">
            Управление комментариями к заказам
          </p>
        </div>
        
        {hasRole(['admin', 'manager', 'technician']) && (
          <Button asChild>
            <Link to="/admin/order-comments/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить комментарий
            </Link>
          </Button>
        )}
      </div>

      {/* Фильтры */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск комментариев..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={(value: 'all' | 'internal' | 'external') => setTypeFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по типу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все типы</SelectItem>
                <SelectItem value="internal">Внутренние</SelectItem>
                <SelectItem value="external">Внешние</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedComments.length > 0 && hasRole(['admin', 'manager']) && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedComments.length} комментариев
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
                      <AlertDialogTitle>Удаление комментариев</AlertDialogTitle>
                      <AlertDialogDescription>
                        Вы уверены, что хотите удалить {selectedComments.length} комментариев?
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

      {/* Таблица комментариев */}
      <Card>
        <CardHeader>
          <CardTitle>Список комментариев</CardTitle>
          <CardDescription>
            Всего: {comments.length} комментариев | Показано: {filteredComments.length}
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
                      checked={selectedComments.length === filteredComments.length && filteredComments.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Заказ</th>
                  <th className="p-3 text-left font-semibold">Автор</th>
                  <th className="p-3 text-left font-semibold">Комментарий</th>
                  <th className="p-3 text-left font-semibold">Тип</th>
                  <th className="p-3 text-left font-semibold">Дата</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredComments.length > 0 ? (
                  filteredComments.map((comment) => (
                    <tr 
                      key={comment.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedComments.includes(comment.id)}
                          onChange={() => toggleSelectComment(comment.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3">
                        <Link 
                          to={`/admin/orders/${comment.orderId}`} 
                          className="text-primary hover:underline"
                        >
                          #{comment.orderId.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{comment.user.firstName} {comment.user.lastName}</span>
                        </div>
                      </td>
                      <td className="p-3 max-w-xs truncate">{comment.comment}</td>
                      <td className="p-3">{getTypeBadge(comment.isInternal)}</td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString('ru-RU')}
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
                              <Link to={`/admin/order-comments/${comment.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager', 'technician']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/order-comments/${comment.id}/edit`}>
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
                                      <AlertDialogTitle>Удаление комментария</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить этот комментарий?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteComment(comment.id)}>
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
                      Комментарии не найдены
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

export default OrderCommentsPage
