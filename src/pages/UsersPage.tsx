import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, UserCheck, UserX, Mail, Phone, Calendar, Shield, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getUsers, deleteUser, updateUser, User, UserRole } from '@/services/api'

const UsersPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      const data = await getUsers()
      setUsers(data)
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить пользователей',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteUser = async (id: string) => {
    try {
      const success = await deleteUser(id)
      if (success) {
        setUsers(users.filter(user => user.id !== id))
        toast({
          title: 'Успех',
          description: 'Пользователь удален',
        })
      }
    } catch (error) {
      console.error('Ошибка удаления пользователя:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить пользователя',
        variant: 'destructive',
      })
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const user = users.find(u => u.id === id)
      if (!user) return

      const success = await updateUser(id, { isActive: !currentStatus })
      if (success) {
        setUsers(users.map(u => 
          u.id === id ? { ...u, isActive: !currentStatus } : u
        ))
        toast({
          title: 'Успех',
          description: `Пользователь ${!currentStatus ? 'активирован' : 'деактивирован'}`,
        })
      }
    } catch (error) {
      console.error('Ошибка изменения статуса:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось изменить статус пользователя',
        variant: 'destructive',
      })
    }
  }

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete') => {
    if (selectedUsers.length === 0) {
      toast({
        title: 'Предупреждение',
        description: 'Выберите хотя бы одного пользователя',
        variant: 'destructive',
      })
      return
    }

    try {
      if (action === 'delete') {
        // Удаление пользователей
        const results = await Promise.all(
          selectedUsers.map(id => deleteUser(id))
        )
        if (results.every(r => r)) {
          setUsers(users.filter(user => !selectedUsers.includes(user.id)))
          setSelectedUsers([])
          toast({
            title: 'Успех',
            description: `${selectedUsers.length} пользователей удалено`,
          })
        }
      } else {
        // Активация/деактивация пользователей
        const newStatus = action === 'activate'
        const results = await Promise.all(
          selectedUsers.map(id => updateUser(id, { isActive: newStatus }))
        )
        if (results.every(r => r)) {
          setUsers(users.map(u => 
            selectedUsers.includes(u.id) ? { ...u, isActive: newStatus } : u
          ))
          setSelectedUsers([])
          toast({
            title: 'Успех',
            description: `${selectedUsers.length} пользователей ${newStatus ? 'активировано' : 'деактивировано'}`,
          })
        }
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

  const toggleSelectUser = (id: string) => {
    setSelectedUsers(prev => 
      prev.includes(id) ? prev.filter(userId => userId !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id))
    }
  }

  const getRoleBadge = (role: UserRole) => {
    const roleConfig: Record<UserRole, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
      admin: { label: 'Админ', variant: 'default' },
      manager: { label: 'Менеджер', variant: 'secondary' },
      technician: { label: 'Техник', variant: 'outline' },
      client: { label: 'Клиент', variant: 'outline' },
      accountant: { label: 'Бухгалтер', variant: 'secondary' },
    }
    return <Badge variant={roleConfig[role].variant}>{roleConfig[role].label}</Badge>
  }

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge variant="default" className="bg-green-500 text-white">Активен</Badge>
    ) : (
      <Badge variant="secondary" className="bg-red-500 text-white">Неактивен</Badge>
    )
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchQuery === '' || 
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.includes(searchQuery)

    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && user.isActive) || 
      (statusFilter === 'inactive' && !user.isActive)

    return matchesSearch && matchesRole && matchesStatus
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
          <h1 className="text-3xl font-bold tracking-tight">Пользователи</h1>
          <p className="text-muted-foreground">
            Управление пользователями системы
          </p>
        </div>
        
        {hasRole(['admin', 'manager']) && (
          <Button asChild>
            <Link to="/admin/users/create">
              <Plus className="mr-2 h-4 w-4" />
              Добавить пользователя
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
                placeholder="Поиск пользователей..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={(value: UserRole | 'all') => setRoleFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Фильтр по роли" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все роли</SelectItem>
                <SelectItem value="admin">Администратор</SelectItem>
                <SelectItem value="manager">Менеджер</SelectItem>
                <SelectItem value="technician">Техник</SelectItem>
                <SelectItem value="client">Клиент</SelectItem>
                <SelectItem value="accountant">Бухгалтер</SelectItem>
              </SelectContent>
            </Select>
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
          </div>
        </CardContent>
      </Card>

      {/* Групповые действия */}
      {selectedUsers.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Выбрано {selectedUsers.length} пользователей
              </p>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleBulkAction('activate')}
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Активировать
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleBulkAction('deactivate')}
                >
                  <UserX className="mr-2 h-4 w-4" />
                  Деактивировать
                </Button>
                {hasRole(['admin']) && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Удаление пользователей</AlertDialogTitle>
                        <AlertDialogDescription>
                          Вы уверены, что хотите удалить {selectedUsers.length} пользователей?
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
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Таблица пользователей */}
      <Card>
        <CardHeader>
          <CardTitle>Список пользователей</CardTitle>
          <CardDescription>
            Всего: {users.length} пользователей | Показано: {filteredUsers.length}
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
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-muted"
                    />
                  </th>
                  <th className="p-3 text-left font-semibold">Пользователь</th>
                  <th className="p-3 text-left font-semibold">Email</th>
                  <th className="p-3 text-left font-semibold">Телефон</th>
                  <th className="p-3 text-left font-semibold">Роль</th>
                  <th className="p-3 text-left font-semibold">Статус</th>
                  <th className="p-3 text-left font-semibold">Последний вход</th>
                  <th className="p-3 text-left font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr 
                      key={user.id} 
                      className="border-b hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => toggleSelectUser(user.id)}
                          className="rounded border-muted"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar || '/avatars/default.png'} alt={user.firstName} />
                            <AvatarFallback className="text-xs">
                              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-muted-foreground">@{user.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">{user.email}</td>
                      <td className="p-3">{user.phone}</td>
                      <td className="p-3">{getRoleBadge(user.role)}</td>
                      <td className="p-3">{getStatusBadge(user.isActive)}</td>
                      <td className="p-3 text-muted-foreground">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('ru-RU') : 'Не было'}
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
                              <Link to={`/admin/users/${user.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Просмотр
                              </Link>
                            </DropdownMenuItem>
                            {hasRole(['admin', 'manager']) && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/admin/users/${user.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Редактировать
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleToggleStatus(user.id, user.isActive)}>
                                  {user.isActive ? (
                                    <>
                                      <UserX className="mr-2 h-4 w-4" />
                                      Деактивировать
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="mr-2 h-4 w-4" />
                                      Активировать
                                    </>
                                  )}
                                </DropdownMenuItem>
                              </>
                            )}
                            {hasRole(['admin']) && (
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
                                      <AlertDialogTitle>Удаление пользователя</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Вы уверены, что хотите удалить пользователя {user.firstName} {user.lastName}?
                                        Это действие нельзя отменить.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Отмена</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>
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
                      Пользователи не найдены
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

export default UsersPage
