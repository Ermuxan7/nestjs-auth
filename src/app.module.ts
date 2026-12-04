import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { DbModule } from './db/db.module';
import { PostsModule } from './posts/posts.module';
import 'dotenv/config';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    DbModule,
    ConfigModule.forRoot({ isGlobal: true }),
    PostsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
