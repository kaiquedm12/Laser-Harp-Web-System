import { Module } from '@nestjs/common';
import { LogsModule } from '../logs/logs.module';
import { DeviceController } from './device.controller';
import { DeviceGateway } from './device.gateway';
import { DeviceService } from './device.service';

@Module({
  imports: [LogsModule],
  controllers: [DeviceController],
  providers: [DeviceService, DeviceGateway],
  exports: [DeviceService, DeviceGateway],
})
export class DeviceModule {}
