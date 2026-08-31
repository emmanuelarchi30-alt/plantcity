import { UsersService } from './users.service';

describe('UsersService', () => {
  it('fallbacks to a valid default avatar when the provided avatar URL is invalid', async () => {
    const repo = {
      findOne: jest.fn(async () => ({
        id: 'user-1',
        name: 'Emmanuel',
        email: 'emmanuel@gmail.com',
        password: 'hashed',
        role: 'user',
        avatar: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLoginAt: null,
      })),
      save: jest.fn(async (user) => user),
      update: jest.fn(),
    };

    const service = new UsersService(repo as any);

    const savedUser = await service.updateProfile('user-1', {
      avatar: 'not-a-valid-url',
    });

    expect(savedUser.avatar).toContain('api.dicebear.com');
    expect(savedUser.avatar).toContain('bottts-neutral');
  });
});
