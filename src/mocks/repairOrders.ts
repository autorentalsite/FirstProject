import { RepairOrder, RepairOrderStatus, RepairOrderPriority } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { mockUsers } from './users'
import { mockDevices } from './devices'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()

export const mockRepairOrders: RepairOrder[] = [
  {
    id: uuidv4(),
    orderNumber: 'ROR-2024-001',
    clientId: mockUsers.find(u => u.role === 'client')!.id,
    client: mockUsers.find(u => u.role === 'client')!,
    deviceId: mockDevices[0].id,
    device: mockDevices[0],
    status: 'new',
    priority: 'high',
    description: 'Ноутбук не включается. При подключении к сети индикатор питания не горит.',
    diagnosis: 'Предварительная диагностика: неисправность блока питания или материнской платы',
    repairCost: 0,
    partsCost: 0,
    totalCost: 0,
    assignedTechnicianId: mockUsers.find(u => u.role === 'technician')!.id,
    assignedTechnician: mockUsers.find(u => u.role === 'technician')!,
    createdAt: now,
    updatedAt: now,
    estimatedCompletionDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Клиент просит ускорить ремонт',
  },
  {
    id: uuidv4(),
    orderNumber: 'ROR-2024-002',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    deviceId: mockDevices[1].id,
    device: mockDevices[1],
    status: 'diagnosing',
    priority: 'medium',
    description: 'Компьютер выключается через 10 минут после включения. Перегрев.',
    diagnosis: 'Температура процессора достигает 95°C. Необходима замена термопасты и очистка системы охлаждения.',
    repairCost: 2500,
    partsCost: 500,
    totalCost: 3000,
    assignedTechnicianId: mockUsers[2].id,
    assignedTechnician: mockUsers[2],
    createdAt: oneWeekAgo,
    updatedAt: threeDaysAgo,
    estimatedCompletionDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Клиент согласен на замену термопасты',
  },
  {
    id: uuidv4(),
    orderNumber: 'ROR-2024-003',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    deviceId: mockDevices[2].id,
    device: mockDevices[2],
    status: 'waiting_for_parts',
    priority: 'urgent',
    description: 'MacBook Pro не заряжается. Проблема с разъемом питания.',
    diagnosis: 'Неисправен разъем MagSafe. Необходима замена разъема.',
    repairCost: 8000,
    partsCost: 12000,
    totalCost: 20000,
    assignedTechnicianId: mockUsers[3].id,
    assignedTechnician: mockUsers[3],
    createdAt: twoWeeksAgo,
    updatedAt: fiveDaysAgo,
    estimatedCompletionDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Запчасть заказана у официального дилера Apple',
  },
  {
    id: uuidv4(),
    orderNumber: 'ROR-2024-004',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    deviceId: mockDevices[3].id,
    device: mockDevices[3],
    status: 'in_repair',
    priority: 'medium',
    description: 'Ноутбук медленно работает. Часто зависания.',
    diagnosis: 'Недостаточно оперативной памяти. Клиент согласен на апгрейд до 32ГБ.',
    repairCost: 3000,
    partsCost: 15000,
    totalCost: 18000,
    assignedTechnicianId: mockUsers[2].id,
    assignedTechnician: mockUsers[2],
    createdAt: twoWeeksAgo,
    updatedAt: threeDaysAgo,
    estimatedCompletionDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Запчасти в наличии',
  },
  {
    id: uuidv4(),
    orderNumber: 'ROR-2024-005',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    deviceId: mockDevices[4].id,
    device: mockDevices[4],
    status: 'completed',
    priority: 'low',
    description: 'Компьютер не выходит в интернет через Wi-Fi.',
    diagnosis: 'Неисправен Wi-Fi модуль. Выполнена замена модуля.',
    repairCost: 1500,
    partsCost: 2500,
    totalCost: 4000,
    assignedTechnicianId: mockUsers[3].id,
    assignedTechnician: mockUsers[3],
    createdAt: twoWeeksAgo,
    updatedAt: now,
    completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    estimatedCompletionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'Ремонт завершен. Клиент удовлетворен.',
  },
]

export const getRepairOrders = async (): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockRepairOrders]), 500)
  })
}

export const getRepairOrderById = async (id: string): Promise<RepairOrder | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = mockRepairOrders.find((o) => o.id === id)
      resolve(order || null)
    }, 500)
  })
}

export const createRepairOrder = async (order: Omit<RepairOrder, 'id' | 'createdAt' | 'updatedAt' | 'client' | 'device' | 'assignedTechnician'>): Promise<RepairOrder> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const client = mockUsers.find(u => u.id === order.clientId)
      const device = mockDevices.find(d => d.id === order.deviceId)
      let assignedTechnician: User | undefined
      
      if (order.assignedTechnicianId) {
        assignedTechnician = mockUsers.find(u => u.id === order.assignedTechnicianId)
      }
      
      const newOrder: RepairOrder = {
        ...order,
        id: uuidv4(),
        orderNumber: `ROR-${new Date().getFullYear()}-${String(mockRepairOrders.length + 1).padStart(3, '0')}`,
        client: client!,
        device: device!,
        assignedTechnician: assignedTechnician,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockRepairOrders.push(newOrder)
      resolve(newOrder)
    }, 500)
  })
}

export const updateRepairOrder = async (id: string, updates: Partial<RepairOrder>): Promise<RepairOrder | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockRepairOrders.findIndex((o) => o.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedOrder = {
        ...mockRepairOrders[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      
      if (updates.clientId) {
        updatedOrder.client = mockUsers.find(u => u.id === updates.clientId)! || updatedOrder.client
      }
      if (updates.deviceId) {
        updatedOrder.device = mockDevices.find(d => d.id === updates.deviceId)! || updatedOrder.device
      }
      if (updates.assignedTechnicianId) {
        updatedOrder.assignedTechnician = mockUsers.find(u => u.id === updates.assignedTechnicianId) || updatedOrder.assignedTechnician
      }
      
      mockRepairOrders[index] = updatedOrder
      resolve(updatedOrder)
    }, 500)
  })
}

export const deleteRepairOrder = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockRepairOrders.findIndex((o) => o.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockRepairOrders.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getRepairOrdersByStatus = async (status: RepairOrderStatus): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockRepairOrders.filter((o) => o.status === status)
      resolve(filtered)
    }, 500)
  })
}

export const getRepairOrdersByClient = async (clientId: string): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockRepairOrders.filter((o) => o.clientId === clientId)
      resolve(filtered)
    }, 500)
  })
}

export const getRepairOrdersByTechnician = async (technicianId: string): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockRepairOrders.filter((o) => o.assignedTechnicianId === technicianId)
      resolve(filtered)
    }, 500)
  })
}

export const getRepairOrdersByPriority = async (priority: RepairOrderPriority): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockRepairOrders.filter((o) => o.priority === priority)
      resolve(filtered)
    }, 500)
  })
}

export const searchRepairOrders = async (query: string): Promise<RepairOrder[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockRepairOrders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(lowerQuery) ||
          o.description.toLowerCase().includes(lowerQuery) ||
          o.diagnosis?.toLowerCase().includes(lowerQuery) ||
          o.client.firstName.toLowerCase().includes(lowerQuery) ||
          o.client.lastName.toLowerCase().includes(lowerQuery) ||
          o.device.brand.toLowerCase().includes(lowerQuery) ||
          o.device.model.toLowerCase().includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}

export const getRepairOrderStats = async (): Promise<{
  total: number
  byStatus: Record<RepairOrderStatus, number>
  byPriority: Record<RepairOrderPriority, number>
  totalRevenue: number
}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const byStatus: Record<RepairOrderStatus, number> = {
        new: 0,
        diagnosing: 0,
        waiting_for_parts: 0,
        in_repair: 0,
        testing: 0,
        completed: 0,
        cancelled: 0,
        returned: 0,
      }
      
      const byPriority: Record<RepairOrderPriority, number> = {
        low: 0,
        medium: 0,
        high: 0,
        urgent: 0,
      }
      
      let totalRevenue = 0
      
      mockRepairOrders.forEach(order => {
        byStatus[order.status]++
        byPriority[order.priority]++
        if (order.status === 'completed') {
          totalRevenue += (order.totalCost || 0)
        }
      })
      
      resolve({
        total: mockRepairOrders.length,
        byStatus,
        byPriority,
        totalRevenue,
      })
    }, 500)
  })
}
