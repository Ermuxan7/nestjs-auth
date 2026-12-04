import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { type Database, DRIZZLE } from 'src/db/db.module';
import { posts } from 'src/db/schema';

@Injectable()
export class PostsService {
  constructor(@Inject(DRIZZLE) private db: Database) {}

  async create(authorId: number, title: string, content: string) {
    const [post] = await this.db
      .insert(posts)
      .values({ authorId, title, content })
      .returning();
    return post;
  }

  findAll() {
    return this.db.query.posts.findMany({
      orderBy: desc(posts.createdAt),
      with: { author: { columns: { id: true, username: true } } },
    });
  }

  async remove(id: number, userId: number) {
    const [deleted] = await this.db
      .delete(posts)
      .where(and(eq(posts.id, id), eq(posts.authorId, userId)))
      .returning();

    if (!deleted) throw new NotFoundException('Post tabilmadi');
    return deleted;
  }

  findByAuthor(authorId: number) {
    return this.db.query.posts.findMany({
      where: eq(posts.authorId, authorId),
      orderBy: desc(posts.createdAt),
    });
  }
}
