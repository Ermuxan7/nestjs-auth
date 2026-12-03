import { Injectable } from '@nestjs/common';

export interface User {
  id: number;
  username: string;
  password: string;
  refreshTokenHash: string | null;
}

@Injectable()
export class UsersService {
  private users: User[] = [];
  private nextId = 1;

  async findByUsername(username: string): Promise<User | undefined> {
    return this.users.find((u) => u.username === username);
  }
  async findById(id: number): Promise<User | undefined> {
    return this.users.find((u) => u.id === id);
  }

  async createUser(username: string, hashedPassword: string): Promise<User> {
    const user: User = {
      id: this.nextId++,
      username,
      password: hashedPassword,
      refreshTokenHash: null,
    };
    this.users.push(user);
    return user;
  }

  async setRefreshTokenHash(id: number, hash: string | null) {
    const user = await this.findById(id);
    if (user) user.refreshTokenHash = hash;
  }
}
