import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { User, AuthState, LoginCredentials, UserRole } from '@/types'
import { mockUsers } from '@/mocks/users'
import { useNavigate } from 'react-router-dom'
import { toast } from '@/components/ui/use-toast'

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  register: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'lastLogin'>) => Promise<void>
  checkAuth: () => Promise<void>
  hasRole: (role: UserRole | UserRole[]) => boolean
  hasAnyRole: (roles: UserRole[]) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  })
  const navigate = useNavigate()

  const checkAuth = useCallback(async () => {
    try {
      // Проверяем наличие токена в localStorage
      const token = localStorage.getItem('auth_token')
      const userData = localStorage.getItem('auth_user')
      
      if (token && userData) {
        const user: User = JSON.parse(userData)
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        })
      } else {
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        })
      }
    } catch (error) {
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: 'Ошибка проверки авторизации',
      })
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = async (credentials: LoginCredentials) => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: null }))

      // Имитация задержки запроса
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Поиск пользователя в моковых данных
      const user = mockUsers.find(
        (u) => u.email === credentials.email && u.password === credentials.password
      )

      if (!user) {
        throw new Error('Неверный email или пароль')
      }

      if (!user.isActive) {
        throw new Error('Аккаунт отключен')
      }

      // Генерация токена (в реальном приложении это будет JWT)
      const token = `mock_token_${user.id}_${Date.now()}`

      // Сохранение в localStorage
      if (credentials.rememberMe) {
        localStorage.setItem('auth_token', token)
        localStorage.setItem('auth_user', JSON.stringify(user))
      } else {
        sessionStorage.setItem('auth_token', token)
        sessionStorage.setItem('auth_user', JSON.stringify(user))
      }

      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })

      // Обновление времени последнего входа
      await import('@/mocks/users').then(({ updateUser }) => {
        updateUser(user.id, { lastLogin: new Date().toISOString() })
      })

      toast({
        title: 'Успех',
        description: `Добро пожаловать, ${user.firstName}!`,
        variant: 'default',
      })

      // Перенаправление в зависимости от роли
      navigateBasedOnRole(user.role)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка авторизации'
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      })
      toast({
        title: 'Ошибка',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const logout = useCallback(() => {
    // Удаление из хранилища
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    sessionStorage.removeItem('auth_token')
    sessionStorage.removeItem('auth_user')

    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    })

    toast({
      title: 'Успех',
      description: 'Вы успешно вышли из системы',
      variant: 'default',
    })

    navigate('/login')
  }, [navigate])

  const register = async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'lastLogin'>) => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: null }))

      // Проверка на существование email
      const existingUser = mockUsers.find((u) => u.email === userData.email)
      if (existingUser) {
        throw new Error('Пользователь с таким email уже существует')
      }

      // Проверка на существование username
      const existingUsername = mockUsers.find((u) => u.username === userData.username)
      if (existingUsername) {
        throw new Error('Пользователь с таким именем уже существует')
      }

      // Имитация задержки запроса
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Создание нового пользователя
      const { createUser } = await import('@/mocks/users')
      const newUser = await createUser({
        ...userData,
        role: 'client', // По умолчанию клиент
        isActive: true,
      })

      // Автоматический вход после регистрации
      await login({
        email: userData.email,
        password: userData.password,
        rememberMe: false,
      })

      toast({
        title: 'Успех',
        description: 'Регистрация прошла успешно!',
        variant: 'default',
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка регистрации'
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      })
      toast({
        title: 'Ошибка',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const hasRole = useCallback(
    (role: UserRole | UserRole[]): boolean => {
      if (!authState.user) return false
      if (Array.isArray(role)) {
        return role.includes(authState.user.role)
      }
      return authState.user.role === role
    },
    [authState.user]
  )

  const hasAnyRole = useCallback(
    (roles: UserRole[]): boolean => {
      if (!authState.user) return false
      return roles.includes(authState.user.role)
    },
    [authState.user]
  )

  const navigateBasedOnRole = useCallback(
    (role: UserRole) => {
      switch (role) {
        case 'admin':
          navigate('/admin/dashboard')
          break
        case 'manager':
          navigate('/admin/orders')
          break
        case 'technician':
          navigate('/admin/my-orders')
          break
        case 'accountant':
          navigate('/admin/payments')
          break
        case 'client':
          navigate('/admin/my-devices')
          break
        default:
          navigate('/admin/dashboard')
      }
    },
    [navigate]
  )

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    register,
    checkAuth,
    hasRole,
    hasAnyRole,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
