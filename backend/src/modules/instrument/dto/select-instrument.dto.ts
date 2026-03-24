import { IsOptional, IsString } from 'class-validator';

export class SelectInstrumentDto {
  @IsString()
  instrument!: string;

  @IsOptional()
  @IsString()
  deviceId?: string;
}
