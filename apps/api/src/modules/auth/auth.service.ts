import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto';

export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly bcryptRounds: number;
  private readonly accessTokenExpiresIn: string;
  private readonly refreshTokenExpiresIn: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.bcryptRounds = this.configService.get<number>('BCRYPT_ROUNDS', 10);
    this.accessTokenExpiresIn = this.configService.get<string>(
      'JWT_EXPIRES_IN',
      '15m',
    );
    this.refreshTokenExpiresIn = this.configService.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      '7d',
    );
  }

  /**
   * Validate user credentials during login
   * @param email - User email
   * @param password - User password (plain text)
   * @returns User object without password if valid, null otherwise
   */
  async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<{ id: string; email: string; password: string; role: string; isActive: boolean; lastLoginAt: Date | null; createdAt: Date; updatedAt: Date; employee: { id: string; userId: string; employeeCode: string; firstName: string; lastName: string; email: string } | null }, 'password'> | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
        include: {
          employee: true,
        },
      });

      if (!user) {
        return null;
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Account is deactivated');
      }

      const isPasswordValid = await this.comparePasswords(
        password,
        user.password,
      );

      if (!isPasswordValid) {
        return null;
      }

      // Update last login timestamp
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      const { password: _password, ...result } = user;
      return result;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException('Error validating user');
    }
  }

  /**
   * Login user and generate JWT tokens
   * @param user - Validated user object
   * @returns Object containing access and refresh tokens
   */
  async login(user: {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
    employee?: {
      id: string;
      firstName: string;
      lastName: string;
    } | null;
  }): Promise<Tokens & { user: { id: string; email: string; role: string; firstName?: string; lastName?: string; isActive: boolean } }> {
    try {
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.employee?.firstName,
          lastName: user.employee?.lastName,
          isActive: user.isActive,
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Error during login');
    }
  }

  /**
   * Register a new user
   * @param dto - Registration data
   * @returns Object containing tokens and user info
   */
  async register(dto: RegisterDto): Promise<Tokens & { user: { id: string; email: string; role: string; firstName?: string; lastName?: string; isActive: boolean } }> {
    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Check if employee code is already used
      if (dto.employeeCode) {
        const existingEmployee = await this.prisma.employee.findUnique({
          where: { employeeCode: dto.employeeCode },
        });

        if (existingEmployee) {
          throw new ConflictException('Employee code already exists');
        }
      }

      // Hash password
      const hashedPassword = await this.hashPassword(dto.password);

      // Create user with employee record in a transaction
      const result = await this.prisma.$transaction(async (tx) => {
        const emailValue = dto.email || `${Date.now()}@temp.local`;

        // Create user
        const user = await tx.user.create({
          data: {
            email: emailValue,
            password: hashedPassword,
            role: dto.role || 'cashier',
            isActive: true,
          },
        });

        // Create employee record if employee code provided
        if (dto.employeeCode) {
          await tx.employee.create({
            data: {
              userId: user.id,
              employeeCode: dto.employeeCode,
              firstName: dto.firstName || '',
              lastName: dto.lastName || '',
              email: emailValue,
              status: 'active',
            },
          });
        }

        return user;
      });

      const tokens = await this.generateTokens(
        result.id,
        result.email,
        result.role,
      );

      await this.storeRefreshToken(result.id, tokens.refreshToken);

      return {
        ...tokens,
        user: {
          id: result.id,
          email: result.email,
          role: result.role,
          firstName: dto.firstName,
          lastName: dto.lastName,
          isActive: result.isActive,
        },
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException('Error during registration');
    }
  }

  /**
   * Refresh access token using refresh token
   * @param token - Refresh token
   * @returns New tokens object
   */
  async refreshToken(token: string): Promise<Tokens> {
    try {
      // Verify refresh token exists in database
      const refreshTokenRecord = await this.prisma.refreshToken.findUnique({
        where: { token },
        include: { user: true },
      });

      if (!refreshTokenRecord) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Check if refresh token is expired
      if (refreshTokenRecord.expiresAt < new Date()) {
        await this.invalidateRefreshToken(token);
        throw new UnauthorizedException('Refresh token expired');
      }

      // Check if user is still active
      if (!refreshTokenRecord.user.isActive) {
        throw new UnauthorizedException('Account is deactivated');
      }

      const user = refreshTokenRecord.user;

      // Generate new tokens
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      // Invalidate old refresh token and store new one
      await this.invalidateRefreshToken(token);
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return tokens;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException('Error refreshing token');
    }
  }

  /**
   * Change user password
   * @param userId - User ID
   * @param currentPassword - Current password
   * @param newPassword - New password
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Verify current password
      const isPasswordValid = await this.comparePasswords(
        currentPassword,
        user.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }

      // Hash new password
      const hashedPassword = await this.hashPassword(newPassword);

      // Update password and invalidate all refresh tokens
      await this.prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: { password: hashedPassword },
        });

        // Invalidate all refresh tokens for security
        await tx.refreshToken.deleteMany({
          where: { userId },
        });
      });
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException('Error changing password');
    }
  }

  /**
   * Logout user by invalidating refresh token
   * @param userId - User ID
   * @param token - Refresh token to invalidate
   */
  async logout(userId: string, token?: string): Promise<void> {
    try {
      if (token) {
        await this.invalidateRefreshToken(token);
      } else {
        // Invalidate all refresh tokens for the user
        await this.prisma.refreshToken.deleteMany({
          where: { userId },
        });
      }
    } catch (error) {
      throw new InternalServerErrorException('Error during logout');
    }
  }

  /**
   * Validate JWT token
   * @param token - JWT access token
   * @returns Token payload if valid
   */
  async validateToken(token: string): Promise<TokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
      return payload as TokenPayload;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  /**
   * Hash password using bcrypt
   * @param password - Plain text password
   * @returns Hashed password
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.bcryptRounds);
  }

  /**
   * Compare password with hash
   * @param password - Plain text password
   * @param hash - Hashed password
   * @returns True if password matches hash
   */
  async comparePasswords(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate access and refresh tokens
   * @param userId - User ID
   * @param email - User email
   * @param role - User role
   * @returns Object containing both tokens
   */
  private async generateTokens(
    userId: string,
    email: string,
    role: string,
  ): Promise<Tokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { email, role },
        {
          subject: userId,
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.accessTokenExpiresIn,
        },
      ),
      this.jwtService.signAsync(
        { email, role },
        {
          subject: userId,
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: this.refreshTokenExpiresIn,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  /**
   * Store refresh token in database
   * @param userId - User ID
   * @param token - Refresh token
   */
  private async storeRefreshToken(
    userId: string,
    token: string,
  ): Promise<void> {
    const expiresAt = new Date();
    // Parse expiration time from config (simplified - assumes days)
    const expiresInDays = parseInt(
      this.refreshTokenExpiresIn.replace('d', ''),
    ) || 7;
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  /**
   * Invalidate (delete) a refresh token
   * @param token - Refresh token to invalidate
   */
  private async invalidateRefreshToken(token: string): Promise<void> {
    await this.prisma.refreshToken.delete({
      where: { token },
    }).catch(() => {
      // Ignore if token doesn't exist
    });
  }
}
