import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Auth } from '../auth/decorators/auth.decorator';
import { UserRole } from './entities/user.entity';

@ApiTags('Usuarios')
@Auth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({
    summary: 'Obtener el perfil del usuario autenticado',
  })
  @ApiOkResponse({ type: UserResponseDto })
  async getProfile(@CurrentUser() currentUser: JwtPayload) {
    const user = await this.usersService.findById(currentUser.sub);
    return this.usersService.toResponse(user);
  }

  @Patch('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Actualizar nombre y avatar del usuario autenticado',
  })
  @ApiOkResponse({ type: UserResponseDto })
  async updateProfile(
    @CurrentUser() currentUser: JwtPayload,
    @Body() dto: UpdateUserDto,
  ) {
    const user = await this.usersService.updateProfile(currentUser.sub, {
      name: dto.name,
      avatar: dto.avatar,
      role: dto.role,
    });
    return this.usersService.toResponse(user);
  }

  @Get()
  @Auth(UserRole.ADMIN)
  @ApiOperation({ summary: 'Listar todos los usuarios (solo admin)' })
  @ApiOkResponse({ type: [UserResponseDto] })
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map((user) => this.usersService.toResponse(user));
  }

  @Get('stats')
  @Auth(UserRole.ADMIN)
  @ApiOperation({ summary: 'Obtener estadísticas de usuarios (solo admin)' })
  async getStats() {
    const users = await this.usersService.findAll();
    const totalUsers = users.length;
    const connectedUsers = users.filter((user) => {
      if (!user.lastLoginAt) return false;
      const diffMinutes = (Date.now() - new Date(user.lastLoginAt).getTime()) / 60000;
      return diffMinutes <= 30;
    }).length;

    return {
      totalUsers,
      connectedUsers,
      leaderEmail: 'emmanuel@gmail.com',
    };
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar un usuario por id (solo admin)' })
  @ApiOkResponse({ type: UserResponseDto })
  async updateUserByAdmin(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    const user = await this.usersService.updateProfile(id, {
      name: dto.name,
      avatar: dto.avatar,
      role: dto.role,
    });
    return this.usersService.toResponse(user);
  }

  @Patch('password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cambiar la contraseña del usuario autenticado',
  })
  @ApiOkResponse({
    schema: { example: { message: 'Contraseña actualizada correctamente' } },
  })
  async changePassword(
    @CurrentUser() currentUser: JwtPayload,
    @Body() dto: ChangePasswordDto,
  ) {
    await this.usersService.changePassword(
      currentUser.sub,
      dto.currentPassword,
      dto.newPassword,
    );
    return { message: 'Contraseña actualizada correctamente' };
  }
}
