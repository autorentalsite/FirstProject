import { Supplier } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

export const mockSuppliers: Supplier[] = [
  {
    id: uuidv4(),
    name: 'OOO ТехноКомп',
    contactPerson: 'Иванов Сергей Петрович',
    phone: '+7 (495) 123-45-67',
    email: 'info@technocomp.ru',
    address: 'г. Москва, ул. Ленина, д. 10, офис 201',
    website: 'https://technocomp.ru',
    rating: 4.8,
    isActive: true,
    notes: 'Основной поставщик комплектующих для ПК. Скидка 10% для постоянных клиентов.',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'IP Системные Решения',
    contactPerson: 'Петрова Мария Ивановна',
    phone: '+7 (495) 234-56-78',
    email: 'sales@sys-resheniya.ru',
    address: 'г. Москва, пр-т Мира, д. 55, стр. 1',
    website: 'https://sys-resheniya.ru',
    rating: 4.5,
    isActive: true,
    notes: 'Поставщик серверного оборудования и сетевых компонентов.',
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'Компания Apple Rus',
    contactPerson: 'Сидоров Алексей Владимирович',
    phone: '+7 (495) 345-67-89',
    email: 'support@apple-rus.ru',
    address: 'г. Москва, ул. Тверская, д. 15',
    website: 'https://apple.com/ru',
    rating: 5.0,
    isActive: true,
    notes: 'Официальный дилер Apple. Поставка оригинальных запчастей.',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    name: 'OOO Компьютерный Мир',
    contactPerson: 'Кузнецова Елена Сергеевна',
    phone: '+7 (495) 456-78-90',
    email: 'order@comp-world.ru',
    address: 'г. Москва, ул. Пушкина, д. 25',
    website: 'https://comp-world.ru',
    rating: 4.2,
    isActive: true,
    notes: 'Широкий ассортимент периферийных устройств.',
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    name: 'IP ТехноСервис',
    contactPerson: 'Новиков Дмитрий Николаевич',
    phone: '+7 (495) 567-89-01',
    email: 'contact@technoservice.ru',
    address: 'г. Москва, ул. Гагарина, д. 30',
    website: 'https://technoservice.ru',
    rating: 4.7,
    isActive: false,
    notes: 'Временно не работает. Проверка в 2024 году.',
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
]

export const getSuppliers = async (): Promise<Supplier[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockSuppliers]), 500)
  })
}

export const getSupplierById = async (id: string): Promise<Supplier | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const supplier = mockSuppliers.find((s) => s.id === id)
      resolve(supplier || null)
    }, 500)
  })
}

export const createSupplier = async (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>): Promise<Supplier> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newSupplier: Supplier = {
        ...supplier,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockSuppliers.push(newSupplier)
      resolve(newSupplier)
    }, 500)
  })
}

export const updateSupplier = async (id: string, updates: Partial<Supplier>): Promise<Supplier | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockSuppliers.findIndex((s) => s.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedSupplier = {
        ...mockSuppliers[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      mockSuppliers[index] = updatedSupplier
      resolve(updatedSupplier)
    }, 500)
  })
}

export const deleteSupplier = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockSuppliers.findIndex((s) => s.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockSuppliers.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getActiveSuppliers = async (): Promise<Supplier[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockSuppliers.filter((s) => s.isActive)
      resolve(filtered)
    }, 500)
  })
}

export const getSuppliersByRating = async (minRating: number): Promise<Supplier[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockSuppliers.filter((s) => s.rating >= minRating)
      resolve(filtered)
    }, 500)
  })
}

export const searchSuppliers = async (query: string): Promise<Supplier[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockSuppliers.filter(
        (s) =>
          s.name.toLowerCase().includes(lowerQuery) ||
          s.contactPerson.toLowerCase().includes(lowerQuery) ||
          s.phone.includes(lowerQuery) ||
          s.email.toLowerCase().includes(lowerQuery) ||
          s.address.toLowerCase().includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}
