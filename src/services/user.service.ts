import * as userRepository from '../repositories/user.repository';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';
import { ConflictError, UnauthorizedError, NotFoundError } from '../utils/errors';
import { User, UserRole } from '../types';
import { RegisterInput, LoginInput, UpdateUserInput } from '../validators/user.validator';

export interface AuthResponse {
  user: Omit<User, 'password_hash'>;
  token: string;
}

export const register = async (input: RegisterInput): Promise<AuthResponse> => {
  const existingUsername = await userRepository.findByUsername(input.username);
  if (existingUsername) {
    throw new ConflictError('Username already exists');
  }

  const existingEmail = await userRepository.findByEmail(input.email);
  if (existingEmail) {
    throw new ConflictError('Email already exists');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await userRepository.create({
    username: input.username,
    email: input.email,
    passwordHash,
    fullName: input.fullName,
    phone: input.phone,
    department: input.department,
  });

  const token = generateToken({
    userId: user.id,
    username: user.username,
    role: user.role,
  });

  const { password_hash: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

export const login = async (input: LoginInput): Promise<AuthResponse> => {
  const user = await userRepository.findByUsername(input.username);
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  if (!user.is_active) {
    throw new UnauthorizedError('Account is deactivated');
  }

  const isPasswordValid = await comparePassword(input.password, user.password_hash);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const token = generateToken({
    userId: user.id,
    username: user.username,
    role: user.role,
  });

  const { password_hash: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

export const getProfile = async (userId: string): Promise<Omit<User, 'password_hash'>> => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  const { password_hash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const updateProfile = async (
  userId: string,
  input: UpdateUserInput
): Promise<Omit<User, 'password_hash'>> => {
  const user = await userRepository.update(userId, {
    fullName: input.fullName,
    phone: input.phone,
    department: input.department,
  });

  if (!user) {
    throw new NotFoundError('User');
  }

  const { password_hash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  const isPasswordValid = await comparePassword(currentPassword, user.password_hash);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const passwordHash = await hashPassword(newPassword);
  await userRepository.updatePassword(userId, passwordHash);
};

export const getAllUsers = async (
  page: number,
  limit: number,
  role?: UserRole,
  isActive?: boolean
) => {
  return userRepository.findAll(page, limit, role, isActive);
};

export const getUserById = async (id: string): Promise<Omit<User, 'password_hash'>> => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new NotFoundError('User');
  }

  const { password_hash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const updateUserRole = async (
  id: string,
  role: UserRole
): Promise<Omit<User, 'password_hash'>> => {
  const user = await userRepository.updateRole(id, role);
  if (!user) {
    throw new NotFoundError('User');
  }

  const { password_hash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

export const deactivateUser = async (id: string): Promise<void> => {
  const user = await userRepository.update(id, { isActive: false });
  if (!user) {
    throw new NotFoundError('User');
  }
};

export const activateUser = async (id: string): Promise<void> => {
  const user = await userRepository.update(id, { isActive: true });
  if (!user) {
    throw new NotFoundError('User');
  }
};

export const getTechnicians = async (): Promise<Omit<User, 'password_hash'>[]> => {
  const users = await userRepository.findTechnicians();
  return users.map(({ password_hash: _, ...user }) => user);
};
