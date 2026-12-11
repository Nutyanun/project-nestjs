import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { TodosService } from './todos.service';

@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Post()
  create(@Body() createTodoDto: any) {
    return this.todosService.create(createTodoDto);
  }

  @Get('progress')
  getProgress() {
    return this.todosService.getProgress();
  }

  @Get()
  findAll(
    @Query('completed') completed?: string,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
  ) {
    return this.todosService.findAll(completed, priority, search, sort);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.todosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTodoDto: any) {
    return this.todosService.update(+id, updateTodoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.todosService.remove(+id);
  }
}
