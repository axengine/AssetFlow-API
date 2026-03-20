import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/userRepository';
import { User, UserRole } from '../types';
import { generateToken } from '../middleware/auth';
import { UnauthorizedError, ValidationError } from '../utils/errors';

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, 'password'>;
  token: string;
}

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async register(input: RegisterInput): Promise<LoginResponse> {
    const existingUser = await this.userRepository.findByUsername(input.username);
    if (existingUser) {
      throw new ValidationError('Username already exists');
    }

    const existingEmail = await this.userRepository.findByEmail(input.email);
    if (existingEmail) {
      throw new ValidationError('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await this.userRepository.create({
      username: input.username,
      email: input.email,
      password: hashedPassword,
      role: input.role,
    });

    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role,
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  async login(input: LoginInput): Promise<LoginResponse> {
    const user = await this.userRepository.findByUsername(input.username);

    if (!user) {
      throw new UnauthorizedError('Invalid username or password');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid username or password');
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role,
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  async getUserById(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new ValidationError('User not found');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getAllUsers(
    page: number = 1,
    limit: number = 10,
    role?: UserRole
  ): Promise<{ users: Omit<User, 'password'>[]; total: number }> {
    const { users, total } = await this.userRepository.findAll(page, limit, role);

    const usersWithoutPassword = users.map(({ password: _, ...user }) => user);

    return { users: usersWithoutPassword, total };
  }

  async updateUser(
    id: string,
    input: { email?: string; password?: string }
  ): Promise<Omit<User, 'password'>> {
    const updateData: { email?: string; password?: string } = {};

    if (input.email) {
      updateData.email = input.email;
    }

    if (input.password) {
      updateData.password = await bcrypt.hash(input.password, 10);
    }

    const user = await this.userRepository.update(id, updateData);

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async deleteUser(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async getTechnicians(): Promise<Omit<User, 'password'>[]> {
    const users = await this.userRepository.findByRole(UserRole.TECHNICIAN);
    return users.map(({ password: _, ...user }) => user);
  }
}
