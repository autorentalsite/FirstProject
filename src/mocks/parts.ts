import { Part, PartCategory } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

export const mockParts: Part[] = [
  {
    id: uuidv4(),
    name: 'Материнская плата ASUS ROG Strix B550-F',
    partNumber: 'ROG-STRIX-B550-F',
    category: 'motherboard',
    manufacturer: 'ASUS',
    price: 12000,
    quantity: 5,
    minQuantity: 2,
    description: 'Материнская плата для процессоров AMD Ryzen 5000 серии, ATX форм-фактор',
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'Процессор Intel Core i7-12700K',
    partNumber: 'BX8071512700K',
    category: 'cpu',
    manufacturer: 'Intel',
    price: 25000,
    quantity: 3,
    minQuantity: 1,
    description: '12-ядерный процессор с тактовой частотой до 5.0 ГГц',
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'Оперативная память DDR4 16GB 3200MHz',
    partNumber: 'F4-3200C16S16GIS',
    category: 'ram',
    manufacturer: 'G.Skill',
    price: 3500,
    quantity: 15,
    minQuantity: 5,
    description: 'Модуль оперативной памяти DDR4, 16ГБ, 3200МГц',
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'SSD NVMe Samsung 980 Pro 1TB',
    partNumber: 'MZ-V8P1T0BW',
    category: 'storage',
    manufacturer: 'Samsung',
    price: 8500,
    quantity: 8,
    minQuantity: 3,
    description: 'Высокоскоростной NVMe SSD, 1ТБ, скорость чтения до 7000 МБ/с',
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'Видеокарта NVIDIA GeForce RTX 3060 Ti',
    partNumber: 'GV-N306TTOC-8GD',
    category: 'gpu',
    manufacturer: 'Gigabyte',
    price: 35000,
    quantity: 2,
    minQuantity: 1,
    description: 'Видеокарта с 8ГБ GDDR6 памяти, поддержка ray tracing',
    isActive: true,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
]

export const getParts = async (): Promise<Part[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockParts]), 500)
  })
}

export const getPartById = async (id: string): Promise<Part | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const part = mockParts.find((p) => p.id === id)
      resolve(part || null)
    }, 500)
  })
}

export const createPart = async (part: Omit<Part, 'id' | 'createdAt' | 'updatedAt'>): Promise<Part> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newPart: Part = {
        ...part,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockParts.push(newPart)
      resolve(newPart)
    }, 500)
  })
}

export const updatePart = async (id: string, updates: Partial<Part>): Promise<Part | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockParts.findIndex((p) => p.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedPart = {
        ...mockParts[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      mockParts[index] = updatedPart
      resolve(updatedPart)
    }, 500)
  })
}

export const deletePart = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockParts.findIndex((p) => p.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockParts.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getPartsByCategory = async (category: PartCategory): Promise<Part[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockParts.filter((p) => p.category === category)
      resolve(filtered)
    }, 500)
  })
}

export const getPartsByManufacturer = async (manufacturer: string): Promise<Part[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockParts.filter((p) => p.manufacturer.toLowerCase() === manufacturer.toLowerCase())
      resolve(filtered)
    }, 500)
  })
}

export const getLowStockParts = async (): Promise<Part[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockParts.filter((p) => p.quantity <= p.minQuantity)
      resolve(filtered)
    }, 500)
  })
}

export const searchParts = async (query: string): Promise<Part[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockParts.filter(
        (p) =>
          p.name.toLowerCase().includes(lowerQuery) ||
          p.partNumber.toLowerCase().includes(lowerQuery) ||
          p.manufacturer.toLowerCase().includes(lowerQuery) ||
          p.description?.toLowerCase().includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}

export const updatePartQuantity = async (id: string, quantityChange: number): Promise<Part | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockParts.findIndex((p) => p.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedPart = {
        ...mockParts[index],
        quantity: Math.max(0, mockParts[index].quantity + quantityChange),
        updatedAt: new Date().toISOString(),
      }
      mockParts[index] = updatedPart
      resolve(updatedPart)
    }, 500)
  })
}
