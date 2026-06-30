import { Service, ServiceCategory } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

export const mockServices: Service[] = [
  {
    id: uuidv4(),
    name: 'Комплексная диагностика компьютера',
    description: 'Полная диагностика всех компонентов компьютера с выдачей отчета о неисправностях',
    category: 'diagnostics',
    basePrice: 1500,
    estimatedTime: 60,
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Замена термопасты',
    description: 'Замена термопасты на процессоре и видеокарте для улучшения теплоотвода',
    category: 'hardware_repair',
    basePrice: 2000,
    estimatedTime: 45,
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'Установка Windows',
    description: 'Чистая установка операционной системы Windows с настройкой драйверов',
    category: 'software_installation',
    basePrice: 2500,
    estimatedTime: 90,
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Восстановление данных',
    description: 'Восстановление удаленных или поврежденных данных с жесткого диска',
    category: 'data_recovery',
    basePrice: 5000,
    estimatedTime: 120,
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'Чистка компьютера от пыли',
    description: 'Полная чистка системного блока или ноутбука от пыли с разборкой',
    category: 'cleaning',
    basePrice: 1800,
    estimatedTime: 30,
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
]

export const getServices = async (): Promise<Service[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockServices]), 500)
  })
}

export const getServiceById = async (id: string): Promise<Service | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const service = mockServices.find((s) => s.id === id)
      resolve(service || null)
    }, 500)
  })
}

export const createService = async (service: Omit<Service, 'id' | 'createdAt' | 'updatedAt'>): Promise<Service> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newService: Service = {
        ...service,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockServices.push(newService)
      resolve(newService)
    }, 500)
  })
}

export const updateService = async (id: string, updates: Partial<Service>): Promise<Service | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockServices.findIndex((s) => s.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedService = {
        ...mockServices[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      mockServices[index] = updatedService
      resolve(updatedService)
    }, 500)
  })
}

export const deleteService = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockServices.findIndex((s) => s.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockServices.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getServicesByCategory = async (category: ServiceCategory): Promise<Service[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockServices.filter((s) => s.category === category)
      resolve(filtered)
    }, 500)
  })
}

export const getActiveServices = async (): Promise<Service[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockServices.filter((s) => s.isActive)
      resolve(filtered)
    }, 500)
  })
}

export const searchServices = async (query: string): Promise<Service[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockServices.filter(
        (s) =>
          s.name.toLowerCase().includes(lowerQuery) ||
          s.description.toLowerCase().includes(lowerQuery) ||
          s.category.toLowerCase().includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}
