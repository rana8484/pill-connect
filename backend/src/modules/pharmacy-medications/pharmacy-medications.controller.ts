import { Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { PharmacyMedicationsService } from './pharmacy-medications.service';
import { CreatePharmacyMedicationDto } from './dto/create-pharmacy-medication.dto';
import { UpdatePharmacyMedicationDto } from './dto/update-pharmacy-medication.dto';
import { PharmacyMedication, PharmacyMedicationStatus } from './pharmacy-medication.entity';

@Controller('pharmacy-medications')
export class PharmacyMedicationsController {
  constructor(private readonly pharmacyMedService: PharmacyMedicationsService) {}

  @Get()
  findAll(): Promise<PharmacyMedication[]> {
    return this.pharmacyMedService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<PharmacyMedication> {
    return this.pharmacyMedService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePharmacyMedicationDto): Promise<PharmacyMedication> {
    return this.pharmacyMedService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePharmacyMedicationDto): Promise<PharmacyMedication> {
    return this.pharmacyMedService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.pharmacyMedService.remove(id);
  }

  @Get('/pharmacy/:pharmacyId')
    async getByPharmacyId(@Param('pharmacyId', ParseIntPipe) pharmacyId: number) {
      return this.pharmacyMedService.getByPharmacyId(pharmacyId);
    }

  @Put(':id/status')
    updateStatus(
      @Param('id', ParseIntPipe) id: number,
      @Body() body: { status: PharmacyMedicationStatus }
    ): Promise<PharmacyMedication> {
      return this.pharmacyMedService.updateStatus(id, body.status);
  }

  @Put('auto-expire/:pharmacyId')
  async autoExpire(@Param('pharmacyId', ParseIntPipe) pharmacyId: number) {
    await this.pharmacyMedService.autoExpireMeds(pharmacyId);
    return { message: `Expired meds updated for pharmacy ${pharmacyId}` };
  }

  @Post('test-expiry-check/:pharmacyId')
  async testExpiryCheck(@Param('pharmacyId') pharmacyId: string) {
    await this.pharmacyMedService.checkAndHandleExpiredPharmacyMedications(parseInt(pharmacyId));
    return { message: 'Expiry check completed for pharmacy' };
  }
}
