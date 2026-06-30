// Основные типы для системы ремонта компьютерной техники

// 1. Пользователи системы
export interface User {
  id: string
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
  role: UserRole
  isActive: boolean
  avatar?: string
  lastLogin?: string
  createdAt: string
  updatedAt: string
}

export type UserRole = 'admin' | 'manager' | 'technician' | 'client' | 'accountant'

// 2. Заказы на ремонт
export interface RepairOrder {
  id: string
  orderNumber: string
  clientId: string
  client: User
  deviceId: string
  device: Device
  status: RepairOrderStatus
  priority: RepairOrderPriority
  description: string
  diagnosis?: string
  repairCost?: number
  partsCost?: number
  totalCost?: number
  assignedTechnicianId?: string
  assignedTechnician?: User
  createdAt: string
  updatedAt: string
  completedAt?: string
  estimatedCompletionDate?: string
  notes?: string
}

export type RepairOrderStatus = 
  | 'new'
  | 'diagnosing'
  | 'waiting_for_parts'
  | 'in_repair'
  | 'testing'
  | 'completed'
  | 'cancelled'
  | 'returned'

export type RepairOrderPriority = 'low' | 'medium' | 'high' | 'urgent'

// 3. Устройства
export interface Device {
  id: string
  serialNumber: string
  type: DeviceType
  brand: string
  model: string
  clientId: string
  client: User
  purchaseDate?: string
  warrantyExpiry?: string
  description?: string
  status: DeviceStatus
  createdAt: string
  updatedAt: string
}

export type DeviceType = 
  | 'desktop'
  | 'laptop'
  | 'monitor'
  | 'printer'
  | 'server'
  | 'tablet'
  | 'phone'
  | 'other'

export type DeviceStatus = 'working' | 'broken' | 'in_repair' | 'retired'

// 4. Комплектующие
export interface Part {
  id: string
  name: string
  partNumber: string
  category: PartCategory
  manufacturer: string
  price: number
  quantity: number
  minQuantity: number
  description?: string
  supplierId?: string
  supplier?: Supplier
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type PartCategory = 
  | 'motherboard'
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'gpu'
  | 'psu'
  | 'cooling'
  | 'case'
  | 'display'
  | 'keyboard'
  | 'mouse'
  | 'other'

// 5. Поставщики
export interface Supplier {
  id: string
  name: string
  contactPerson: string
  phone: string
  email: string
  address: string
  website?: string
  rating: number
  isActive: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

// 6. Услуги
export interface Service {
  id: string
  name: string
  description: string
  category: ServiceCategory
  basePrice: number
  estimatedTime: number // в минутах
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type ServiceCategory = 
  | 'diagnostics'
  | 'hardware_repair'
  | 'software_installation'
  | 'data_recovery'
  | 'cleaning'
  | 'upgrade'
  | 'maintenance'
  | 'other'

// 7. Запчасти в заказе
export interface OrderPart {
  id: string
  orderId: string
  partId: string
  part: Part
  quantity: number
  unitPrice: number
  totalPrice: number
  status: OrderPartStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export type OrderPartStatus = 'ordered' | 'received' | 'installed' | 'returned' | 'cancelled'

// 8. Услуги в заказе
export interface OrderService {
  id: string
  orderId: string
  serviceId: string
  service: Service
  quantity: number
  unitPrice: number
  totalPrice: number
  status: OrderServiceStatus
  technicianId?: string
  technician?: User
  startTime?: string
  endTime?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export type OrderServiceStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'

// 9. Платежи
export interface Payment {
  id: string
  orderId: string
  order?: RepairOrder
  amount: number
  paymentMethod: PaymentMethod
  status: PaymentStatus
  transactionDate: string
  transactionReference?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'online' | 'other'
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded'

// 10. Отчеты
export interface Report {
  id: string
  name: string
  type: ReportType
  description?: string
  parameters: Record<string, any>
  generatedById: string
  generatedBy: User
  generatedAt: string
  filePath?: string
  status: ReportStatus
  createdAt: string
  updatedAt: string
}

export type ReportType = 
  | 'daily_orders'
  | 'monthly_revenue'
  | 'technician_performance'
  | 'inventory'
  | 'customer_satisfaction'
  | 'expenses'
  | 'custom'

export type ReportStatus = 'pending' | 'generating' | 'completed' | 'failed'

// 11. Комментарии к заказам
export interface OrderComment {
  id: string
  orderId: string
  userId: string
  user: User
  comment: string
  isInternal: boolean
  createdAt: string
  updatedAt: string
}

// 12. Настройки системы
export interface SystemSetting {
  id: string
  key: string
  value: string
  description?: string
  category: string
  isEditable: boolean
  createdAt: string
  updatedAt: string
}

// 13. Журнал действий
export interface AuditLog {
  id: string
  userId: string
  user: User
  action: AuditAction
  entityType: string
  entityId: string
  oldValues?: Record<string, any>
  newValues?: Record<string, any>
  ipAddress?: string
  userAgent?: string
  createdAt: string
}

export type AuditAction = 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout' | 'export' | 'import'

// Типы для авторизации
export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterCredentials {
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
  username: string
}

// Типы для пагинации
export interface PaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  search?: string
  filter?: Record<string, any>
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

// Типы для фильтров
export interface FilterOption {
  value: string
  label: string
}

export interface TableColumn<T> {
  key: keyof T | string
  header: string
  sortable?: boolean
  render?: (item: T) => React.ReactNode
  width?: string
}

// Типы для форм
export interface FormField {
  name: string
  label: string
  type: string
  placeholder?: string
  required?: boolean
  options?: FilterOption[]
  value?: any
  error?: string
  disabled?: boolean
}
