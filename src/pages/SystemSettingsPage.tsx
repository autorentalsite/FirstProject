import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Settings, Save, Plus, Edit, Trash2, Search, MoreHorizontal } from 'lucide-react'
import { motion } from 'framer-motion'
import { getSystemSettings, updateSystemSetting, SystemSetting } from '@/services/api'

const SystemSettingsPage = () => {
  const { hasRole } = useAuth()
  const { toast } = useToast()
  const [settings, setSettings] = useState<SystemSetting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [editingSettings, setEditingSettings] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setIsLoading(true)
      const data = await getSystemSettings()
      setSettings(data)
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить настройки системы',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSetting = async (id: string) => {
    try {
      const setting = settings.find(s => s.id === id)
      if (!setting) return

      const newValue = editingSettings[id] || setting.value
      
      const success = await updateSystemSetting(id, { value: newValue })
      if (success) {
        setSettings(settings.map(s => 
          s.id === id ? { ...s, value: newValue } : s
        ))
        setEditingSettings(prev => ({ ...prev, [id]: '' }))
        toast({
          title: 'Успех',
          description: 'Настройка сохранена',
        })
      }
    } catch (error) {
      console.error('Ошибка сохранения настройки:', error)
      toast({
        title: 'Ошибка',
        description: 'Не удалось сохранить настройку',
        variant: 'destructive',
      })
    }
  }

  const handleEditSetting = (id: string, currentValue: string) => {
    setEditingSettings(prev => ({ ...prev, [id]: currentValue }))
  }

  const handleCancelEdit = (id: string) => {
    setEditingSettings(prev => {
      const newState = { ...prev }
      delete newState[id]
      return newState
    })
  }

  const getCategoryLabel = (category: string) => {
    const labelMap: Record<string, string> = {
      general: 'Общие',
      orders: 'Заказы',
      warranty: 'Гарантия',
      finance: 'Финансы',
      notifications: 'Уведомления',
      security: 'Безопасность',
    }
    return labelMap[category] || category
  }

  const filteredSettings = settings.filter(setting => {
    const matchesSearch = searchQuery === '' || 
      setting.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      setting.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      setting.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      setting.category.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSearch
  })

  // Группировка настроек по категориям
  const groupedSettings = filteredSettings.reduce((acc, setting) => {
    const category = getCategoryLabel(setting.category)
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(setting)
    return acc
  }, {} as Record<string, SystemSetting[]>)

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
          <h1 className="text-3xl font-bold tracking-tight">Настройки системы</h1>
          <p className="text-muted-foreground">
            Управление параметрами системы
          </p>
        </div>
      </div>

      {/* Поиск */}
      <Card>
        <CardContent className="p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск настроек..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Настройки по категориям */}
      <div className="space-y-6">
        {Object.entries(groupedSettings).map(([category, categorySettings]) => (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                {category}
              </CardTitle>
              <CardDescription>
                {categorySettings.length} настройки
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {categorySettings.map((setting) => (
                  <div 
                    key={setting.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Label className="font-medium">{setting.key}</Label>
                        {!setting.isEditable && (
                          <Badge variant="outline" className="text-xs">
                            Только для чтения
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {editingSettings[setting.id] !== undefined ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={editingSettings[setting.id]}
                            onChange={(e) => handleEditSetting(setting.id, e.target.value)}
                            className="w-64"
                          />
                          <Button 
                            size="sm" 
                            onClick={() => handleSaveSetting(setting.id)}
                          >
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleCancelEdit(setting.id)}
                          >
                            Отмена
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span className="text-sm font-mono">{setting.value}</span>
                          {setting.isEditable && hasRole(['admin']) && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleEditSetting(setting.id, setting.value)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Дополнительные действия */}
      {hasRole(['admin']) && (
        <Card>
          <CardHeader>
            <CardTitle>Дополнительные действия</CardTitle>
            <CardDescription>Управление системными параметрами</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Button variant="outline" className="h-auto p-6 flex flex-col items-center justify-center gap-2">
                <Settings className="h-6 w-6" />
                <span>Импорт настроек</span>
              </Button>
              <Button variant="outline" className="h-auto p-6 flex flex-col items-center justify-center gap-2">
                <Save className="h-6 w-6" />
                <span>Экспорт настроек</span>
              </Button>
              <Button variant="outline" className="h-auto p-6 flex flex-col items-center justify-center gap-2">
                <Trash2 className="h-6 w-6" />
                <span>Сброс к умолчаниям</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}

export default SystemSettingsPage
