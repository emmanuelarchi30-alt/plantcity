import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserDto {
  @ApiProperty({ example: 'Emmanuel', required: false })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede superar 100 caracteres' })
  name?: string;

  @ApiProperty({ example: 'https://i.pravatar.cc/150?img=12', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'La URL del avatar no puede exceder 500 caracteres' })
  avatar?: string;

  @ApiProperty({ example: UserRole.ADMIN, enum: UserRole, required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
