export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// Demo accounts
const demoAccounts: User[] = [
  {
    id: 'demo-admin',
    email: 'admin@mca.edu',
    password: 'admin123',
    role: 'admin',
    firstName: 'Admin',
    lastName: 'User',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-teacher',
    email: 'teacher@mca.edu',
    password: 'teacher123',
    role: 'teacher',
    firstName: 'Maria',
    lastName: 'Santos',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-student',
    email: 'student@mca.edu',
    password: 'student123',
    role: 'student',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    createdAt: new Date().toISOString(),
  },
];

// Mock authentication for prototype
export const login = async (email: string, password: string): Promise<User | null> => {
  // Check demo accounts first
  const demoUser = demoAccounts.find((u) => u.email === email && u.password === password);
  if (demoUser) {
    localStorage.setItem('currentUser', JSON.stringify(demoUser));
    return demoUser;
  }
  
  // In real app, this would call JSON Server
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find((u: User) => u.email === email && u.password === password);
  
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    return user;
  }
  return null;
};

export const register = async (userData: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  
  const newUser: User = {
    ...userData,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  localStorage.setItem('currentUser', JSON.stringify(newUser));
  
  return newUser;
};

export const logout = () => {
  localStorage.removeItem('currentUser');
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('currentUser');
  return userStr ? JSON.parse(userStr) : null;
};
