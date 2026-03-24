import { Body, Controller, Get, Post } from '@nestjs/common';
import { InstrumentService } from './instrument.service';
import { SelectInstrumentDto } from './dto/select-instrument.dto';

@Controller('instrument')
export class InstrumentController {
  constructor(private readonly instrumentService: InstrumentService) {}

  @Get()
  getInstruments() {
    return this.instrumentService.getInstruments();
  }

  @Post('select')
  selectInstrument(@Body() dto: SelectInstrumentDto) {
    return this.instrumentService.selectInstrument(
      dto.instrument,
      dto.deviceId,
    );
  }
}
