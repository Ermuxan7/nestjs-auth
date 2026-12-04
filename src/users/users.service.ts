import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { type Database, DRIZZLE } from 'src/db/db.module';
import { users, User } from 'src/db/schema';

// export interface User {
//   id: number;
//   username: string;
//   password: string;
//   refreshTokenHash: string | null;
// }

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private db: Database) {}

  async findByUsername(username: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.username, username));

    return user;
  }
  async findById(id: number): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(username: string, hashedPassword: string): Promise<User> {
    const [user] = await this.db
      .insert(users)
      .values({ username, password: hashedPassword })
      .returning();
    return user;
  }

  async setRefreshTokenHash(id: number, hash: string | null) {
    await this.db
      .update(users)
      .set({ refreshTokenHash: hash })
      .where(eq(users.id, id));
  }
}
