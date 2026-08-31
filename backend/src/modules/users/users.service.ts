import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { UserResponseDto } from './dto/user-response.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      lastLoginAt: new Date(),
    });
  }

  async create(name: string, email: string, password: string): Promise<User> {
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con este correo');
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = this.usersRepository.create({
      name,
      email,
      password: hashedPassword,
      avatar: this.getDefaultAvatar(name),
    });
    return this.usersRepository.save(user);
  }

  async updateProfile(
    userId: string,
    data: { name?: string; avatar?: string; role?: string },
  ): Promise<User> {
    const user = await this.findById(userId);

    if (data.name !== undefined) {
      user.name = data.name.trim();
    }

    if (data.avatar !== undefined) {
      const normalizedAvatar = this.normalizeAvatarUrl(data.avatar);
      user.avatar = normalizedAvatar || this.getDefaultAvatar(user.name);
    }

    if (data.role !== undefined) {
      user.role = data.role as any;
    }

    return this.usersRepository.save(user);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.findById(userId);

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'La nueva contraseña debe ser diferente a la actual',
      );
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await this.usersRepository.save(user);
  }

  toResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar ?? this.getDefaultAvatar(user.name),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLoginAt: user.lastLoginAt ?? undefined,
    };
  }

  private getDefaultAvatar(name: string): string {
    const seed = encodeURIComponent((name || 'usuario').trim() || 'usuario');
    return `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${seed}`;
  }

  private normalizeAvatarUrl(value?: string): string | null {
    if (!value) {
      return null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const isDataUri = trimmed.startsWith('data:image/');
    const isHttpUrl = /^https?:\/\//i.test(trimmed);

    if (isDataUri || isHttpUrl) {
      return trimmed;
    }

    return null;
  }
}
