import { Controller, Get, Param } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');
const COUNTER_FILE = join(DATA_DIR, 'counter.txt');

@Controller()
export class AppController {
  // GET /
  @Get()
  hello() {
    return { message: 'Привіт з NestJS! v3' };
  }

  // GET /hello/:name
  @Get('hello/:name')
  helloName(@Param('name') name: string) {
    return { message: `Привіт, ${name}!` };
  }

    // GET /counter
  @Get('counter')
  counter() {
    mkdirSync(DATA_DIR, { recursive: true });
    const current = existsSync(COUNTER_FILE)
      ? Number(readFileSync(COUNTER_FILE, 'utf8'))
      : 0;
    const visits = current + 1;
    writeFileSync(COUNTER_FILE, String(visits));
    return { visits, file: COUNTER_FILE };
  }

   // GET /health
  @Get('health')
  health() {
    return { status: 'ok' };
  }

  //only for testing purpose
  @Get('health2')
  health2() {
    return { status: 'ok' };
  }
}
