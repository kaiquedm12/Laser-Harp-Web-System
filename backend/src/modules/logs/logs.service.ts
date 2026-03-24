import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service';

@Injectable()
export class LogsService {
  constructor(private readonly prisma: PrismaService) {}

  async createLog(payload: {
    string: number;
    instrument: string;
    timestamp: number;
    deviceId: string;
  }) {
    const instrument = await this.prisma.instrument.upsert({
      where: { name: payload.instrument },
      update: {},
      create: { name: payload.instrument },
    });

    return this.prisma.log.create({
      data: {
        string: payload.string,
        instrumentId: instrument.id,
        deviceId: payload.deviceId,
        timestamp: new Date(payload.timestamp),
      },
      include: {
        instrument: true,
        device: true,
      },
    });
  }

  async getLogs(limit = 100) {
    return this.prisma.log.findMany({
      include: {
        instrument: true,
        device: true,
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  }
}
