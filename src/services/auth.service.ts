import jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { UserService } from './user.service';
import { AppError } from '../middleware/error.middleware';
import { LoginInput, RegisterInput } from '../validators/auth.validators';
import { User } from '../models/User';
import { UserRole } from '../models/enums';

export class AuthService {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async register(input: RegisterInput): Promise<{ user: Partial<User> }> {
    const user = await this.userService.createUser({
      ...input,
      role: input.role || UserRole.APPLICANT,
    });

    const { password, ...userWithoutPassword } = user;
    return { user: userWithoutPassword };
  }

  async login(input: LoginInput): Promise<{
    accessToken: string;
    refreshToken: string;
    user: Partial<User>;
  }> {
    const user = await this.userService.findByEmail(input.email);

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is disabled', 401);
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    const { password, ...userWithoutPassword } = user;
    return { accessToken, refreshToken, user: userWithoutPassword };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
        id: string;
      };

      const user = await this.userService.findById(decoded.id);

      if (!user.isActive) {
        throw new AppError('Account is disabled', 401);
      }

      const accessToken = this.generateAccessToken(user as unknown as User);
      return { accessToken };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  private generateAccessToken(user: User): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
    );
  }

  private generateRefreshToken(user: User): string {
    return jwt.sign(
      { id: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
    );
  }
}