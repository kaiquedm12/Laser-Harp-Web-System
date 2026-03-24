import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PrismaModule } from './infra/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { DeviceModule } from './modules/device/device.module';
import { InstrumentModule } from './modules/instrument/instrument.module';
import { LogsModule } from './modules/logs/logs.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    LogsModule,
    DeviceModule,
    InstrumentModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
