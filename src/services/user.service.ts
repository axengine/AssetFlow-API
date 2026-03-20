import { Repository } from 'typeorm';
import { AppDataSource } from '../data-source';
import { User } from '../models/User';
import { AppError } from '../middleware/error.middleware';
import { CreateUserInput, UpdateUserInput } from '../validators/user.validators';
import * as bcrypt from 'bcryptjs';

export class UserService {
  private userRepository: Repository<User>;

  constructor() {
    this.userRepository = AppDataSource.getRepository(User);
  }

  async createUser(input: CreateUserInput): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: [{ username: input.username }, { email: input.email }],
    });

    if (existingUser) {
      throw new AppError('User with this username or email already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);

    const user = this.userRepository.create({
      ...input,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  async findAll(page = 1, limit = 10): Promise<{ users: User[]; total: number }> {
    const [users, total] = await this.userRepository.findAndCount({
      select: ['id', 'username', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { users, total };
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'username', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt'],
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    const user = await this.findById(id);

    if (input.username || input.email) {
      const existingUser = await this.userRepository.findOne({
        where: [
          { username: input.username },
          { email: input.email },
        ],
      });

      if (existingUser && existingUser.id !== id) {
        throw new AppError('Username or email already in use', 409);
      }
    }

    Object.assign(user, input);
    return this.userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.userRepository.delete(id);

    if (result.affected === 0) {
      throw new AppError('User not found', 404);
    }
  }
}