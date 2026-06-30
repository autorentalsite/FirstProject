// API сервисы для работы с данными
// Этот файл объединяет все моковые сервисы

export * from '@/mocks/users'
export * from '@/mocks/devices'
export * from '@/mocks/repairOrders'
export * from '@/mocks/parts'
export * from '@/mocks/suppliers'
export * from '@/mocks/services'

// Дополнительные сервисы для других сущностей

import { v4 as uuidv4 } from 'uuid'
import {
  OrderPart,
  OrderService,
  Payment,
  Report,
  OrderComment,
  SystemSetting,
  AuditLog,
  OrderPartStatus,
  OrderServiceStatus,
  PaymentMethod,
  PaymentStatus,
  ReportType,
  ReportStatus,
  AuditAction,
} from '@/types'
import { mockUsers } from '@/mocks/users'
import { mockRepairOrders } from '@/mocks/repairOrders'
import { mockParts } from '@/mocks/parts'
import { mockServices } from '@/mocks/services'

const now = new Date().toISOString()

// Моковые данные для OrderPart
export const mockOrderParts: OrderPart[] = [
  {
    id: uuidv4(),
    orderId: mockRepairOrders[0].id,
    partId: mockParts[0].id,
    part: mockParts[0],
    quantity: 1,
    unitPrice: mockParts[0].price,
    totalPrice: mockParts[0].price * 1,
    status: 'ordered',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    orderId: mockRepairOrders[1].id,
    partId: mockParts[2].id,
    part: mockParts[2],
    quantity: 2,
    unitPrice: mockParts[2].price,
    totalPrice: mockParts[2].price * 2,
    status: 'received',
    createdAt: now,
    updatedAt: now,
  },
]

// CRUD для OrderPart
export const getOrderParts = async (): Promise<OrderPart[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockOrderParts]), 500))
}

export const getOrderPartById = async (id: string): Promise<OrderPart | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const part = mockOrderParts.find((op) => op.id === id)
      resolve(part || null)
    }, 500)
  })
}

export const createOrderPart = async (orderPart: Omit<OrderPart, 'id' | 'createdAt' | 'updatedAt' | 'part'>): Promise<OrderPart> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const part = mockParts.find(p => p.id === orderPart.partId)
      const newOrderPart: OrderPart = {
        ...orderPart,
        id: uuidv4(),
        part: part!,
        unitPrice: part?.price || 0,
        totalPrice: (part?.price || 0) * orderPart.quantity,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockOrderParts.push(newOrderPart)
      resolve(newOrderPart)
    }, 500)
  })
}

export const updateOrderPart = async (id: string, updates: Partial<OrderPart>): Promise<OrderPart | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockOrderParts.findIndex((op) => op.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedOrderPart = {
        ...mockOrderParts[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      if (updates.partId) {
        const part = mockParts.find(p => p.id === updates.partId)
        if (part) {
          updatedOrderPart.part = part
          updatedOrderPart.unitPrice = part.price
          updatedOrderPart.totalPrice = part.price * (updates.quantity || updatedOrderPart.quantity)
        }
      }
      mockOrderParts[index] = updatedOrderPart
      resolve(updatedOrderPart)
    }, 500)
  })
}

export const deleteOrderPart = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockOrderParts.findIndex((op) => op.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockOrderParts.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

// Моковые данные для OrderService
export const mockOrderServices: OrderService[] = [
  {
    id: uuidv4(),
    orderId: mockRepairOrders[0].id,
    serviceId: mockServices[0].id,
    service: mockServices[0],
    quantity: 1,
    unitPrice: mockServices[0].basePrice,
    totalPrice: mockServices[0].basePrice * 1,
    status: 'pending',
    technicianId: mockUsers.find(u => u.role === 'technician')!.id,
    technician: mockUsers.find(u => u.role === 'technician')!,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    orderId: mockRepairOrders[1].id,
    serviceId: mockServices[1].id,
    service: mockServices[1],
    quantity: 1,
    unitPrice: mockServices[1].basePrice,
    totalPrice: mockServices[1].basePrice * 1,
    status: 'in_progress',
    technicianId: mockUsers[2].id,
    technician: mockUsers[2],
    startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    createdAt: now,
    updatedAt: now,
  },
]

// CRUD для OrderService
export const getOrderServices = async (): Promise<OrderService[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockOrderServices]), 500))
}

export const getOrderServiceById = async (id: string): Promise<OrderService | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const service = mockOrderServices.find((os) => os.id === id)
      resolve(service || null)
    }, 500)
  })
}

export const createOrderService = async (orderService: Omit<OrderService, 'id' | 'createdAt' | 'updatedAt' | 'service' | 'technician'>): Promise<OrderService> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const service = mockServices.find(s => s.id === orderService.serviceId)
      let technician: User | undefined
      
      if (orderService.technicianId) {
        technician = mockUsers.find(u => u.id === orderService.technicianId)
      }
      
      const newOrderService: OrderService = {
        ...orderService,
        id: uuidv4(),
        service: service!,
        technician: technician,
        unitPrice: service?.basePrice || 0,
        totalPrice: (service?.basePrice || 0) * orderService.quantity,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockOrderServices.push(newOrderService)
      resolve(newOrderService)
    }, 500)
  })
}

export const updateOrderService = async (id: string, updates: Partial<OrderService>): Promise<OrderService | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockOrderServices.findIndex((os) => os.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedOrderService = {
        ...mockOrderServices[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      if (updates.serviceId) {
        const service = mockServices.find(s => s.id === updates.serviceId)
        if (service) {
          updatedOrderService.service = service
          updatedOrderService.unitPrice = service.basePrice
          updatedOrderService.totalPrice = service.basePrice * (updates.quantity || updatedOrderService.quantity)
        }
      }
      if (updates.technicianId) {
        updatedOrderService.technician = mockUsers.find(u => u.id === updates.technicianId)
      }
      mockOrderServices[index] = updatedOrderService
      resolve(updatedOrderService)
    }, 500)
  })
}

export const deleteOrderService = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockOrderServices.findIndex((os) => os.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockOrderServices.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

// Моковые данные для Payment
export const mockPayments: Payment[] = [
  {
    id: uuidv4(),
    orderId: mockRepairOrders[4].id,
    order: mockRepairOrders[4],
    amount: 4000,
    paymentMethod: 'cash',
    status: 'completed',
    transactionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    transactionReference: 'CASH-2024-001',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    orderId: mockRepairOrders[2].id,
    order: mockRepairOrders[2],
    amount: 10000,
    paymentMethod: 'card',
    status: 'pending',
    transactionDate: now,
    transactionReference: 'CARD-2024-002',
    createdAt: now,
    updatedAt: now,
  },
]

// CRUD для Payment
export const getPayments = async (): Promise<Payment[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockPayments]), 500))
}

export const getPaymentById = async (id: string): Promise<Payment | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const payment = mockPayments.find((p) => p.id === id)
      resolve(payment || null)
    }, 500)
  })
}

export const createPayment = async (payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt' | 'order'>): Promise<Payment> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = mockRepairOrders.find(o => o.id === payment.orderId)
      const newPayment: Payment = {
        ...payment,
        id: uuidv4(),
        order: order,
        transactionDate: payment.transactionDate || new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockPayments.push(newPayment)
      resolve(newPayment)
    }, 500)
  })
}

export const updatePayment = async (id: string, updates: Partial<Payment>): Promise<Payment | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockPayments.findIndex((p) => p.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedPayment = {
        ...mockPayments[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      if (updates.orderId) {
        updatedPayment.order = mockRepairOrders.find(o => o.id === updates.orderId) || updatedPayment.order
      }
      mockPayments[index] = updatedPayment
      resolve(updatedPayment)
    }, 500)
  })
}

export const deletePayment = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockPayments.findIndex((p) => p.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockPayments.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

// Моковые данные для Report
export const mockReports: Report[] = [
  {
    id: uuidv4(),
    name: 'Отчет по заказам за текущий месяц',
    type: 'monthly_revenue',
    description: 'Отчет о доходах и количестве заказов за текущий месяц',
    parameters: { month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    generatedById: mockUsers.find(u => u.role === 'admin')!.id,
    generatedBy: mockUsers.find(u => u.role === 'admin')!,
    generatedAt: now,
    status: 'completed',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Отчет по производительности техников',
    type: 'technician_performance',
    description: 'Анализ производительности техников за последний квартал',
    parameters: { startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), endDate: now },
    generatedById: mockUsers.find(u => u.role === 'manager')!.id,
    generatedBy: mockUsers.find(u => u.role === 'manager')!,
    generatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

// CRUD для Report
export const getReports = async (): Promise<Report[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockReports]), 500))
}

export const getReportById = async (id: string): Promise<Report | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const report = mockReports.find((r) => r.id === id)
      resolve(report || null)
    }, 500)
  })
}

export const createReport = async (report: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'generatedBy' | 'generatedAt' | 'status'>): Promise<Report> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const generatedBy = mockUsers.find(u => u.id === report.generatedById)
      const newReport: Report = {
        ...report,
        id: uuidv4(),
        generatedBy: generatedBy!,
        generatedAt: new Date().toISOString(),
        status: 'completed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockReports.push(newReport)
      resolve(newReport)
    }, 500)
  })
}

export const updateReport = async (id: string, updates: Partial<Report>): Promise<Report | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockReports.findIndex((r) => r.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedReport = {
        ...mockReports[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      if (updates.generatedById) {
        updatedReport.generatedBy = mockUsers.find(u => u.id === updates.generatedById)! || updatedReport.generatedBy
      }
      mockReports[index] = updatedReport
      resolve(updatedReport)
    }, 500)
  })
}

export const deleteReport = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockReports.findIndex((r) => r.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockReports.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

// Моковые данные для OrderComment
export const mockOrderComments: OrderComment[] = [
  {
    id: uuidv4(),
    orderId: mockRepairOrders[0].id,
    userId: mockUsers.find(u => u.role === 'client')!.id,
    user: mockUsers.find(u => u.role === 'client')!,
    comment: 'Когда будет готов ремонт? Очень срочно нужно.',
    isInternal: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: uuidv4(),
    orderId: mockRepairOrders[0].id,
    userId: mockUsers.find(u => u.role === 'technician')!.id,
    user: mockUsers.find(u => u.role === 'technician')!,
    comment: 'Заказан блок питания. Ожидаем поставку через 2 дня.',
    isInternal: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

// CRUD для OrderComment
export const getOrderComments = async (): Promise<OrderComment[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockOrderComments]), 500))
}

export const getOrderCommentsByOrder = async (orderId: string): Promise<OrderComment[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockOrderComments.filter((oc) => oc.orderId === orderId)
      resolve(filtered)
    }, 500)
  })
}

export const createOrderComment = async (comment: Omit<OrderComment, 'id' | 'createdAt' | 'updatedAt' | 'user'>): Promise<OrderComment> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.id === comment.userId)
      const newComment: OrderComment = {
        ...comment,
        id: uuidv4(),
        user: user!,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockOrderComments.push(newComment)
      resolve(newComment)
    }, 500)
  })
}

export const deleteOrderComment = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockOrderComments.findIndex((oc) => oc.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockOrderComments.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

// Моковые данные для SystemSetting
export const mockSystemSettings: SystemSetting[] = [
  {
    id: uuidv4(),
    key: 'company_name',
    value: 'ТехноРемонт',
    description: 'Название компании',
    category: 'general',
    isEditable: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    key: 'company_address',
    value: 'г. Москва, ул. Ленина, д. 10',
    description: 'Адрес компании',
    category: 'general',
    isEditable: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    key: 'default_order_priority',
    value: 'medium',
    description: 'Приоритет по умолчанию для новых заказов',
    category: 'orders',
    isEditable: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    key: 'warranty_period_months',
    value: '12',
    description: 'Срок гарантии в месяцах',
    category: 'warranty',
    isEditable: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    key: 'min_profit_margin',
    value: '20',
    description: 'Минимальная наценка в процентах',
    category: 'finance',
    isEditable: true,
    createdAt: now,
    updatedAt: now,
  },
]

// CRUD для SystemSetting
export const getSystemSettings = async (): Promise<SystemSetting[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockSystemSettings]), 500))
}

export const getSystemSettingByKey = async (key: string): Promise<SystemSetting | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const setting = mockSystemSettings.find((s) => s.key === key)
      resolve(setting || null)
    }, 500)
  })
}

export const updateSystemSetting = async (id: string, updates: Partial<SystemSetting>): Promise<SystemSetting | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockSystemSettings.findIndex((s) => s.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedSetting = {
        ...mockSystemSettings[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      mockSystemSettings[index] = updatedSetting
      resolve(updatedSetting)
    }, 500)
  })
}

// Моковые данные для AuditLog
export const mockAuditLogs: AuditLog[] = [
  {
    id: uuidv4(),
    userId: mockUsers.find(u => u.role === 'admin')!.id,
    user: mockUsers.find(u => u.role === 'admin')!,
    action: 'create',
    entityType: 'user',
    entityId: mockUsers[1].id,
    oldValues: {},
    newValues: { username: 'manager1', role: 'manager' },
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: uuidv4(),
    userId: mockUsers.find(u => u.role === 'technician')!.id,
    user: mockUsers.find(u => u.role === 'technician')!,
    action: 'update',
    entityType: 'repair_order',
    entityId: mockRepairOrders[0].id,
    oldValues: { status: 'new' },
    newValues: { status: 'diagnosing' },
    ipAddress: '192.168.1.101',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

// CRUD для AuditLog
export const getAuditLogs = async (): Promise<AuditLog[]> => {
  return new Promise((resolve) => setTimeout(() => resolve([...mockAuditLogs]), 500))
}

export const getAuditLogsByUser = async (userId: string): Promise<AuditLog[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockAuditLogs.filter((al) => al.userId === userId)
      resolve(filtered)
    }, 500)
  })
}

export const getAuditLogsByEntity = async (entityType: string, entityId: string): Promise<AuditLog[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockAuditLogs.filter((al) => al.entityType === entityType && al.entityId === entityId)
      resolve(filtered)
    }, 500)
  })
}

export const createAuditLog = async (log: Omit<AuditLog, 'id' | 'createdAt' | 'user'>): Promise<AuditLog> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.id === log.userId)
      const newLog: AuditLog = {
        ...log,
        id: uuidv4(),
        user: user!,
        createdAt: new Date().toISOString(),
      }
      mockAuditLogs.push(newLog)
      resolve(newLog)
    }, 500)
  })
}
