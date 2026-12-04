import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('posts')
export class PostsController {
  constructor(private postService: PostsService) {}

  @UseGuards(AuthGuard)
  @Get()
  findAll() {
    return this.postService.findAll();
  }

  @UseGuards(AuthGuard)
  @Post()
  create(@Req() req, @Body() body: { title: string; content: string }) {
    return this.postService.create(req.user.sub, body.title, body.content);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.postService.remove(id, req.user.sub);
  }

  // posts.controller.ts
  @UseGuards(AuthGuard)
  @Get('me')
  findMine(@Req() req) {
    return this.postService.findByAuthor(req.user.sub);
  }
}
