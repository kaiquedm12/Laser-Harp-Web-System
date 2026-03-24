import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { DeviceGateway } from '../device/device.gateway';
import { DeviceService } from '../device/device.service';

const DEFAULT_INSTRUMENTS = ['piano', 'guitar', 'violin', 'flute'];

@Injectable()
export class InstrumentService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly deviceService: DeviceService,
    private readonly deviceGateway: DeviceGateway,
  ) {}

  async onModuleInit(): Promise<void> {
    for (const instrumentName of DEFAULT_INSTRUMENTS) {
      await this.prisma.instrument.upsert({
        where: { name: instrumentName },
        update: {},
        create: { name: instrumentName },
      });
    }
  }

  async getInstruments() {
    const instruments = await this.prisma.instrument.findMany({
      orderBy: { name: 'asc' },
    });

    const primaryDevice = await this.deviceService.getOrCreateDefaultDevice();

    return {
      currentInstrumentId: primaryDevice.currentInstrumentId,
      devices: await this.prisma.device.findMany({
        include: { currentInstrument: true },
        orderBy: { createdAt: 'asc' },
      }),
      instruments,
    };
  }

  async selectInstrument(instrumentName: string, deviceId?: string) {
    const instrument = await this.prisma.instrument.findUnique({
      where: { name: instrumentName },
    });

    if (!instrument) {
      throw new NotFoundException('Instrument not found');
    }

    const targetDevice = deviceId
      ? await this.deviceService.getDeviceOrThrow(deviceId)
      : await this.deviceService.getOrCreateDefaultDevice();

    await this.prisma.device.update({
      where: { id: targetDevice.id },
      data: {
        currentInstrumentId: instrument.id,
      },
    });

    this.deviceGateway.emitChangeInstrument(targetDevice.id, instrument.name);

    return {
      message: 'Instrument changed successfully',
      deviceId: targetDevice.id,
      instrument: instrument.name,
    };
  }
}
