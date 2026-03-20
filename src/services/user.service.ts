import { UserRepository } from '../repositories/user.repository';
import { User } from '../models/user.model';
import { UserRole } from '../types';
import { hashPassword } from '../utils/jwt.utils';
import { AppError } from '../middleware/error.middleware';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async createUser(userData: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: UserRole;
  }): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    const hashedPassword = await hashPassword(userData.password);
    return this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });
  }

  async getUsers(
    page: number,
    limit: number,
    filters?: { role?: UserRole; isActive?: boolean }
  ): Promise<{ users: User[]; total: number }> {
    return this.userRepository.findAll(page, limit, filters);
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    if (userData.email) {
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser && existingUser.id !== id) {
        throw new AppError('Email already in use', 400);
      }
    }

    const updatedUser = await this.userRepository.update(id, userData);
    if (!updatedUser) {
      throw new AppError('User not found', 404);
    }
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    const success = await this.userRepository.delete(id);
    if (!success) {
      throw new AppError('User not found', 404);
    }
  }

  async getTechnicians(): Promise<User[]> {
    return this.userRepository.findTechnicians();
  }
}
