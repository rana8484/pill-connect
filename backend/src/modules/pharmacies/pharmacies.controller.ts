import { Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { PharmaciesService } from './pharmacies.service';
import { CreatePharmacyDto } from './dto/create-pharmacy.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';
import { Pharmacy } from './pharmacy.entity';

@Controller('pharmacies')
export class PharmaciesController {
  constructor(private readonly pharmaciesService: PharmaciesService) {}

  @Get()
  findAll(): Promise<Pharmacy[]> {
    return this.pharmaciesService.findAll();
  }
  
  @Get('available-medications')
  getAvailableMeds(): Promise<Pharmacy[]> {
    return this.pharmaciesService.findPharmaciesWithAvailableMeds();
  }

  @Get('available-medications/search')
  searchAvailableMeds(@Query('name') name: string): Promise<Pharmacy[]> {
    return this.pharmaciesService.searchAvailableMedications(name);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Pharmacy> {
    return this.pharmaciesService.findOne(id);
  }

  @Post()
  create(@Body() createPharmacyDto: CreatePharmacyDto): Promise<Pharmacy> {
    return this.pharmaciesService.create(createPharmacyDto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePharmacyDto: UpdatePharmacyDto,
  ): Promise<Pharmacy> {
    return this.pharmaciesService.update(id, updatePharmacyDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.pharmaciesService.remove(id);
  }
}
