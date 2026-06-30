import { Device, DeviceType, DeviceStatus } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { mockUsers } from './users'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

export const mockDevices: Device[] = [
  {
    id: uuidv4(),
    serialNumber: 'DELL-XPS-2023-001',
    type: 'laptop',
    brand: 'Dell',
    model: 'XPS 15',
    clientId: mockUsers.find(u => u.role === 'client')!.id,
    client: mockUsers.find(u => u.role === 'client')!,
    purchaseDate: oneMonthAgo,
    warrantyExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Ноутбук Dell XPS 15 с 16ГБ ОЗУ и 512ГБ SSD',
    status: 'broken',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    serialNumber: 'HP-PAVILION-2023-002',
    type: 'desktop',
    brand: 'HP',
    model: 'Pavilion Gaming Desktop',
    clientId: mockUsers.find(u => u.role === 'client')!.id,
    client: mockUsers.find(u => u.role === 'client')!,
    purchaseDate: oneMonthAgo,
    warrantyExpiry: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Игровой компьютер HP Pavilion с RTX 3060',
    status: 'in_repair',
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    serialNumber: 'MACBOOK-PRO-2022-003',
    type: 'laptop',
    brand: 'Apple',
    model: 'MacBook Pro 14',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    purchaseDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    warrantyExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'MacBook Pro 14 дюймов с чипом M1 Pro',
    status: 'working',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    serialNumber: 'LENOVO-THINKPAD-2023-004',
    type: 'laptop',
    brand: 'Lenovo',
    model: 'ThinkPad T14',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    purchaseDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    warrantyExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Бизнес-ноутбук Lenovo ThinkPad T14',
    status: 'broken',
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    serialNumber: 'ASUS-ROG-2023-005',
    type: 'desktop',
    brand: 'Asus',
    model: 'ROG Strix G16',
    clientId: mockUsers[4].id,
    client: mockUsers[4],
    purchaseDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    warrantyExpiry: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString(),
    description: 'Игровой компьютер ASUS ROG Strix с RTX 4070',
    status: 'retired',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
]

export const getDevices = async (): Promise<Device[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockDevices]), 500)
  })
}

export const getDeviceById = async (id: string): Promise<Device | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const device = mockDevices.find((d) => d.id === id)
      resolve(device || null)
    }, 500)
  })
}

export const createDevice = async (device: Omit<Device, 'id' | 'createdAt' | 'updatedAt' | 'client'>): Promise<Device> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const client = mockUsers.find(u => u.id === device.clientId)
      const newDevice: Device = {
        ...device,
        id: uuidv4(),
        client: client!,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockDevices.push(newDevice)
      resolve(newDevice)
    }, 500)
  })
}

export const updateDevice = async (id: string, updates: Partial<Device>): Promise<Device | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockDevices.findIndex((d) => d.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedDevice = {
        ...mockDevices[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      if (updates.clientId) {
        updatedDevice.client = mockUsers.find(u => u.id === updates.clientId)! || updatedDevice.client
      }
      mockDevices[index] = updatedDevice
      resolve(updatedDevice)
    }, 500)
  })
}

export const deleteDevice = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockDevices.findIndex((d) => d.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockDevices.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getDevicesByClient = async (clientId: string): Promise<Device[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockDevices.filter((d) => d.clientId === clientId)
      resolve(filtered)
    }, 500)
  })
}

export const getDevicesByStatus = async (status: DeviceStatus): Promise<Device[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockDevices.filter((d) => d.status === status)
      resolve(filtered)
    }, 500)
  })
}

export const getDevicesByType = async (type: DeviceType): Promise<Device[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockDevices.filter((d) => d.type === type)
      resolve(filtered)
    }, 500)
  })
}

export const searchDevices = async (query: string): Promise<Device[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockDevices.filter(
        (d) =>
          d.serialNumber.toLowerCase().includes(lowerQuery) ||
          d.brand.toLowerCase().includes(lowerQuery) ||
          d.model.toLowerCase().includes(lowerQuery) ||
          d.description?.toLowerCase().includes(lowerQuery) ||
          d.client.firstName.toLowerCase().includes(lowerQuery) ||
          d.client.lastName.toLowerCase().includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}
