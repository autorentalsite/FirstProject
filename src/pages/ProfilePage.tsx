import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { User, Mail, Phone, Lock, Edit, Save, Camera, Calendar, Shield, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { updateUser, User as UserType } from '@/services/api'

const ProfilePage = () => {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState<Partial<UserType>>({})
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        username: user.username,
      })
      setIsLoading(false)
    }
  }, [user])

  const handleSaveProfile = async () => {
    if (!user) return

    try {
      setIsLoading(true)
      const success = await updateUser(user.id, profileData)
      if (success) {
        toast({
          title: 'Успех',
          description: 'Профиль успешно обновлен',
        })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Ошибка обновления профиля:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось обновить профиль',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangePassword = async () => {
    if (!user) return

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Ошибка',
        description: 'Новые пароли не совпадают',
        variant: 'destructive',
      })
      return
    }

    if (oldPassword !== user.password) {
      toast({
        title: 'Ошибка',
        description: 'Старый пароль введен неверно',
        variant: 'destructive',
      })
      return
    }

    try {
      setIsLoading(true)
      const success = await updateUser(user.id, { password: newPassword })
      if (success) {
        toast({
          title: 'Успех',
          description: 'Пароль успешно изменен',
        })
        setOldPassword('')
        setNewPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      console.error('Ошибка изменения пароля:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось изменить пароль',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleBadge = () => {
    const roleMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
      admin: { label: 'Администратор', variant: 'default' },
      manager: { label: 'Менеджер', variant: 'secondary' },
      technician: { label: 'Техник', variant: 'outline' },
      client: { label: 'Клиент', variant: 'outline' },
      accountant: { label: 'Бухгалтер', variant: 'secondary' },
    }
    return user ? (
      <Badge variant={roleMap[user.role]?.variant || 'outline'}>
        {roleMap[user.role]?.label || user.role}
      </Badge>
    ) : null
  }

  if (!user) {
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
      className="space-y-6 max-w-4xl"
    >
      {/* Заголовок */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Мой профиль</h1>
        <p className="text-muted-foreground">
          Управление личными данными
        </p>
      </div>

      {/* Карточка профиля */}
      <Card>
        <CardHeader className="flex flex-col items-center text-center">
          <Avatar className="h-24 w-24 mb-4">
            <AvatarImage src={user.avatar || '/avatars/default.png'} alt={user.firstName} />
            <AvatarFallback className="text-2xl">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <CardTitle>
            {user.firstName} {user.lastName}
          </CardTitle>
          <CardDescription>
            {getRoleBadge()}
          </CardDescription>
          <div className="mt-4">
            <Button variant="outline" size="sm">
              <Camera className="mr-2 h-4 w-4" />
              Изменить аватар
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Основная информация */}
            <div className="space-y-2">
              <h3 className="font-semibold">Основная информация</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Имя</Label>
                  {isEditing ? (
                    <Input
                      id="firstName"
                      value={profileData.firstName || ''}
                      onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted/50">{user.firstName}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Фамилия</Label>
                  {isEditing ? (
                    <Input
                      id="lastName"
                      value={profileData.lastName || ''}
                      onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted/50">{user.lastName}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Имя пользователя</Label>
                  {isEditing ? (
                    <Input
                      id="username"
                      value={profileData.username || ''}
                      onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted/50">@{user.username}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email || ''}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted/50">{user.email}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      type="tel"
                      value={profileData.phone || ''}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    />
                  ) : (
                    <div className="p-2 border rounded-md bg-muted/50">{user.phone}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Роль</Label>
                  <div className="p-2 border rounded-md bg-muted/50">{getRoleBadge()}</div>
                </div>
              </div>
            </div>

            {/* Статус аккаунта */}
            <div className="space-y-2">
              <h3 className="font-semibold">Статус аккаунта</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Статус</Label>
                  <div className="p-2 border rounded-md bg-muted/50">
                    {user.isActive ? 'Активен' : 'Неактивен'}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Последний вход</Label>
                  <div className="p-2 border rounded-md bg-muted/50">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleString('ru-RU') : 'Не было'}
                  </div>
                </div>
              </div>
            </div>

            {/* Кнопки управления профилем */}
            <div className="flex gap-2 pt-4">
              {isEditing ? (
                <>
                  <Button onClick={handleSaveProfile} disabled={isLoading}>
                    {isLoading ? <LoadingSpinner size="sm" /> : <Save className="mr-2 h-4 w-4" />}
                    Сохранить
                  </Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isLoading}>
                    Отмена
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Редактировать профиль
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Изменение пароля */}
      <Card>
        <CardHeader>
          <CardTitle>Изменение пароля</CardTitle>
          <CardDescription>
            Измените свой пароль для повышения безопасности аккаунта
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="oldPassword">Старый пароль</Label>
              <Input
                id="oldPassword"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Введите текущий пароль"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">Новый пароль</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Введите новый пароль"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Подтвердите новый пароль</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Подтвердите новый пароль"
              />
            </div>
            <Button 
              onClick={handleChangePassword} 
              disabled={isLoading || !oldPassword || !newPassword || !confirmPassword}
            >
              {isLoading ? <LoadingSpinner size="sm" /> : 'Изменить пароль'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Дополнительная информация */}
      <Card>
        <CardHeader>
          <CardTitle>Дополнительная информация</CardTitle>
          <CardDescription>
            Информация о вашем аккаунте
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>ID пользователя</Label>
              <div className="p-2 border rounded-md bg-muted/50 text-sm font-mono">
                {user.id}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Дата создания</Label>
              <div className="p-2 border rounded-md bg-muted/50">
                {new Date(user.createdAt).toLocaleString('ru-RU')}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Последнее обновление</Label>
              <div className="p-2 border rounded-md bg-muted/50">
                {new Date(user.updatedAt).toLocaleString('ru-RU')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Опасная зона */}
      <Card variant="destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Опасная зона</CardTitle>
          <CardDescription>
            Действия, которые могут повлиять на ваш аккаунт
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-semibold">Выход из системы</h3>
                <p className="text-sm text-muted-foreground">
                  Завершите текущий сеанс
                </p>
              </div>
              <Button variant="destructive" onClick={logout}>
                Выйти
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default ProfilePage
