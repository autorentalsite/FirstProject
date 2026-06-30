import { User, UserRole } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const now = new Date().toISOString()
const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

export const mockUsers: User[] = [
  {
    id: uuidv4(),
    username: 'admin',
    email: 'admin@repairshop.ru',
    password: 'admin123',
    firstName: 'Иван',
    lastName: 'Иванов',
    phone: '+7 (900) 000-00-00',
    role: 'admin',
    isActive: true,
    avatar: '/avatars/admin.png',
    lastLogin: now,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    username: 'manager1',
    email: 'manager@repairshop.ru',
    password: 'manager123',
    firstName: 'Мария',
    lastName: 'Петрова',
    phone: '+7 (901) 111-11-11',
    role: 'manager',
    isActive: true,
    avatar: '/avatars/manager.png',
    lastLogin: oneWeekAgo,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    username: 'tech1',
    email: 'tech1@repairshop.ru',
    password: 'tech123',
    firstName: 'Алексей',
    lastName: 'Сидоров',
    phone: '+7 (902) 222-22-22',
    role: 'technician',
    isActive: true,
    avatar: '/avatars/technician.png',
    lastLogin: now,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    username: 'tech2',
    email: 'tech2@repairshop.ru',
    password: 'tech456',
    firstName: 'Елена',
    lastName: 'Кузнецова',
    phone: '+7 (903) 333-33-33',
    role: 'technician',
    isActive: true,
    avatar: '/avatars/technician2.png',
    lastLogin: oneWeekAgo,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
  {
    id: uuidv4(),
    username: 'client1',
    email: 'client1@email.ru',
    password: 'client123',
    firstName: 'Дмитрий',
    lastName: 'Новиков',
    phone: '+7 (904) 444-44-44',
    role: 'client',
    isActive: true,
    avatar: '/avatars/client.png',
    lastLogin: now,
    createdAt: twoWeeksAgo,
    updatedAt: now,
  },
  {
    id: uuidv4(),
    username: 'accountant',
    email: 'accountant@repairshop.ru',
    password: 'account123',
    firstName: 'Ольга',
    lastName: 'Смирнова',
    phone: '+7 (905) 555-55-55',
    role: 'accountant',
    isActive: true,
    avatar: '/avatars/accountant.png',
    lastLogin: oneWeekAgo,
    createdAt: twoWeeksAgo,
    updatedAt: oneWeekAgo,
  },
]

export const getUsers = async (): Promise<User[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockUsers]), 500)
  })
}

export const getUserById = async (id: string): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = mockUsers.find((u) => u.id === id)
      resolve(user || null)
    }, 500)
  })
}

export const createUser = async (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser: User = {
        ...user,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockUsers.push(newUser)
      resolve(newUser)
    }, 500)
  })
}

export const updateUser = async (id: string, updates: Partial<User>): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockUsers.findIndex((u) => u.id === id)
      if (index === -1) {
        resolve(null)
        return
      }
      const updatedUser = {
        ...mockUsers[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
      mockUsers[index] = updatedUser
      resolve(updatedUser)
    }, 500)
  })
}

export const deleteUser = async (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockUsers.findIndex((u) => u.id === id)
      if (index === -1) {
        resolve(false)
        return
      }
      mockUsers.splice(index, 1)
      resolve(true)
    }, 500)
  })
}

export const getUsersByRole = async (role: UserRole): Promise<User[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockUsers.filter((u) => u.role === role)
      resolve(filtered)
    }, 500)
  })
}

export const searchUsers = async (query: string): Promise<User[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerQuery = query.toLowerCase()
      const filtered = mockUsers.filter(
        (u) =>
          u.username.toLowerCase().includes(lowerQuery) ||
          u.email.toLowerCase().includes(lowerQuery) ||
          u.firstName.toLowerCase().includes(lowerQuery) ||
          u.lastName.toLowerCase().includes(lowerQuery) ||
          u.phone.includes(lowerQuery)
      )
      resolve(filtered)
    }, 500)
  })
}
