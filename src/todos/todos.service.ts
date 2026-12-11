import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}

@Injectable()
export class TodosService implements OnModuleInit {
  // กำหนดตำแหน่งไฟล์ todos.json ที่จะเก็บข้อมูลถาวรไว้ในโฟลเดอร์โปรเจกต์
  private readonly filePath = path.join(process.cwd(), 'todos.json');
  private todos: Todo[] = [];

  // ข้อมูลตั้งต้น (จะถูกสร้างให้อัตโนมัติถ้ายังไม่มีไฟล์ todos.json)
  private readonly defaultTodos: Todo[] = [
    {
      id: 1,
      title: 'งานวิชาศตวรรษที่ 21',
      completed: true,
      priority: 'high',
    },
    {
      id: 2,
      title: 'พรีเซนต์วิชา EPR',
      completed: false,
      priority: 'high',
    },
    {
      id: 3,
      title: 'พาลูกพลัมไปหยอดยา ถ่ายพยาธิ',
      completed: false,
      priority: 'medium',
    },
  ];

  // โหลดข้อมูลจากไฟล์ todos.json ทันทีที่เปิดเซิร์ฟเวอร์
  onModuleInit() {
    this.loadTodos();
  }

  private loadTodos() {
    if (fs.existsSync(this.filePath)) {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      this.todos = JSON.parse(data);
    } else {
      this.todos = [...this.defaultTodos];
      this.saveTodos();
    }
  }

  // บันทึกข้อมูลล่าสุดลงไฟล์ todos.json
  private saveTodos() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.todos, null, 2), 'utf-8');
  }

  // เพิ่มรายการใหม่ + รันเลข id สั้นๆ ต่อจากตัวล่าสุด (4, 5, 6...)
  create(createTodoDto: any) {
    // หาเลข id ที่มากที่สุดที่มีอยู่ตอนนี้ แล้วบวกเพิ่ม 1 (ถ้าไม่มีข้อมูลเลย ให้เริ่มที่ 1)
    const maxId = this.todos.length > 0 
      ? Math.max(...this.todos.map((t) => t.id)) 
      : 0;

    const newTodo: Todo = {
      id: maxId + 1,
      title: createTodoDto.title,
      completed: false,
      priority: createTodoDto.priority || 'medium',
    };
    this.todos.push(newTodo);
    this.saveTodos();
    return newTodo;
  }

  // ดึงข้อมูลทั้งหมด + รองรับการกรองและเรียงลำดับ
  findAll(completed?: string, priority?: string, search?: string, sort?: string) {
    let result = [...this.todos];

    if (completed !== undefined) {
      const isCompleted = completed === 'true';
      result = result.filter((todo) => todo.completed === isCompleted);
    }

    if (priority) {
      result = result.filter((todo) => todo.priority === priority);
    }

    if (search) {
      result = result.filter((todo) =>
        todo.title.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (sort === 'priority') {
      const weight = { high: 1, medium: 2, low: 3 };
      result.sort((a, b) => weight[a.priority] - weight[b.priority]);
    }

    return result;
  }

  // คำนวณเปอร์เซ็นต์ความคืบหน้า + หลอดพลัง
  getProgress() {
    const total = this.todos.length;
    const completed = this.todos.filter((t) => t.completed).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    const filledBlocks = Math.round(percentage / 10);
    const emptyBlocks = 10 - filledBlocks;
    const progressBar = '█'.repeat(filledBlocks) + '░'.repeat(emptyBlocks);

    let statusMessage = 'เพิ่งเริ่มต้น ทำงานต่อไป';
    if (percentage === 100) statusMessage = 'เคลียร์งานครบ 100% แล้ว';
    else if (percentage >= 70) statusMessage = 'เคลียร์งานใกล้ครบแล้ว';
    else if (percentage >= 40) statusMessage = 'ทำงานมาได้ครึ่งทางแล้ว';

    return {
      percentage: `${percentage}%`,
      progressBar: `[${progressBar}]`,
      summary: `ทำเสร็จแล้ว ${completed} จากทั้งหมด ${total} งาน (ค้างอีก ${pending} งาน)`,
      message: statusMessage,
    };
  }

  // ค้นหารายการเดียว
  findOne(id: number) {
    const todo = this.todos.find((todo) => todo.id === id);
    if (!todo) {
      throw new NotFoundException(`ไม่พบรายการงานรหัส #${id}`);
    }
    return todo;
  }

  // แก้ไขข้อมูล + บันทึกลงไฟล์
  update(id: number, updateTodoDto: any) {
    const todo = this.findOne(id);
    Object.assign(todo, updateTodoDto);
    this.saveTodos();
    return todo;
  }

  // ลบข้อมูลออกจากระบบจริงๆ + บันทึกลงไฟล์
  remove(id: number) {
    const index = this.todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      throw new NotFoundException(`ไม่สามารถลบได้ เนื่องจากไม่พบรหัส #${id}`);
    }
    const deletedTodo = this.todos.splice(index, 1)[0];
    this.saveTodos();
    return {
      message: `ลบรายการ "${deletedTodo.title}" เรียบร้อยแล้ว`,
      deleted: deletedTodo,
    };
  }
}