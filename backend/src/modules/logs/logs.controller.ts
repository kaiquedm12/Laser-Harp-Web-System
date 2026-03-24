import { Controller, Get, Query } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  getLogs(@Query('limit') limit?: string) {
    const parsedLimit = Number(limit);
    return this.logsService.getLogs(
      Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 100,
    );
  }
}
