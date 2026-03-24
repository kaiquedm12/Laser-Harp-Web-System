import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class NotePlayedDto {
  @IsInt()
  @Min(1)
  string!: number;

  @IsString()
  instrument!: string;

  @IsInt()
  @Min(1)
  timestamp!: number;

  @IsOptional()
  @IsString()
  deviceId?: string;
}
