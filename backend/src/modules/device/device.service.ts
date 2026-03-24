import { Injectable, NotFoundException } from '@nestjs/common';
import { Device, DeviceStatus } from '@prisma/client';
import { PrismaService } from '../../infra/prisma/prisma.service';

@Injectable()
export class DeviceService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateDefaultDevice(): Promise<Device> {
    const existing = await this.prisma.device.findFirst({
      orderBy: { createdAt: 'asc' },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.device.create({
      data: {
        name: 'ESP32-Default',
      },
    });
  }

  async getDeviceOrThrow(id: string): Promise<Device> {
    const device = await this.prisma.device.findUnique({ where: { id } });
    if (!device) {
      throw new NotFoundException('Device not found');
    }
    return device;
  }

  async markStatus(deviceId: string, status: DeviceStatus) {
    await this.prisma.device.update({
      where: { id: deviceId },
      data: { status },
    });
  }

  async getStatus() {
    return this.prisma.device.findMany({
      include: { currentInstrument: true },
      orderBy: { createdAt: 'asc' },
    });
  }
}
