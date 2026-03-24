import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { DeviceStatus } from '@prisma/client';
import { Server, Socket } from 'socket.io';
import { DeviceService } from './device.service';
import { LogsService } from '../logs/logs.service';
import { NotePlayedDto } from './dto/note-played.dto';

interface ClientMeta {
  type: 'esp' | 'frontend';
  deviceId: string;
}

@WebSocketGateway({
  namespace: '/ws',
  cors: {
    origin: '*',
  },
})
export class DeviceGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly espSocketsByDevice = new Map<string, string>();
  private readonly socketMeta = new Map<string, ClientMeta>();

  constructor(
    private readonly deviceService: DeviceService,
    private readonly logsService: LogsService,
  ) {}

  afterInit() {
    // Gateway ready for ESP/front clients.
  }

  async handleConnection(client: Socket): Promise<void> {
    const type = client.handshake.query.type === 'esp' ? 'esp' : 'frontend';
    const requestedDeviceId =
      typeof client.handshake.query.deviceId === 'string'
        ? client.handshake.query.deviceId
        : undefined;

    const safeRequestedDeviceId =
      requestedDeviceId &&
      requestedDeviceId !== 'undefined' &&
      requestedDeviceId !== 'null' &&
      requestedDeviceId.trim() !== ''
        ? requestedDeviceId
        : undefined;

    let device;
    if (safeRequestedDeviceId) {
      try {
        device = await this.deviceService.getDeviceOrThrow(
          safeRequestedDeviceId,
        );
      } catch {
        // Invalid device id from client query should not crash the gateway.
        device = await this.deviceService.getOrCreateDefaultDevice();
      }
    } else {
      device = await this.deviceService.getOrCreateDefaultDevice();
    }

    const meta: ClientMeta = { type, deviceId: device.id };
    this.socketMeta.set(client.id, meta);
    await client.join(`device:${device.id}`);

    if (type === 'esp') {
      this.espSocketsByDevice.set(device.id, client.id);
      await this.deviceService.markStatus(device.id, DeviceStatus.ONLINE);
      this.server.emit('deviceStatus', {
        deviceId: device.id,
        status: DeviceStatus.ONLINE,
      });
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    const meta = this.socketMeta.get(client.id);
    this.socketMeta.delete(client.id);

    if (!meta) {
      return;
    }

    if (meta.type === 'esp') {
      this.espSocketsByDevice.delete(meta.deviceId);
      await this.deviceService.markStatus(meta.deviceId, DeviceStatus.OFFLINE);
      this.server.emit('deviceStatus', {
        deviceId: meta.deviceId,
        status: DeviceStatus.OFFLINE,
      });
    }
  }

  @SubscribeMessage('notePlayed')
  async onNotePlayed(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: NotePlayedDto,
  ) {
    const meta = this.socketMeta.get(client.id);
    if (!meta || meta.type !== 'esp') {
      return { ok: false, message: 'Only ESP clients can emit notePlayed' };
    }

    const log = await this.logsService.createLog({
      string: payload.string,
      instrument: payload.instrument,
      timestamp: payload.timestamp,
      deviceId: meta.deviceId,
    });

    this.server.emit('notePlayed', {
      id: log.id,
      string: log.string,
      instrument: log.instrument.name,
      deviceId: log.deviceId,
      timestamp: log.timestamp.getTime(),
    });

    return { ok: true };
  }

  emitChangeInstrument(deviceId: string, instrument: string): void {
    const socketId = this.espSocketsByDevice.get(deviceId);
    if (!socketId) {
      return;
    }

    this.server.to(socketId).emit('changeInstrument', { instrument });
    this.server.emit('instrumentChanged', {
      deviceId,
      instrument,
    });
  }
}
