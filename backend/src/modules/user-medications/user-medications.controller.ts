import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { UserMedicationsService } from './user-medications.service';
import { CreateUserMedicationDto } from './dto/create-user-medication.dto';
import { UpdateUserMedicationDto } from './dto/update-user-medication.dto';
import { UserMedication } from './user-medication.entity';

@Controller('user-medications')
export class UserMedicationsController {
  constructor(private readonly userMedService: UserMedicationsService) {}

  @Get()
  async findAll(): Promise<UserMedication[]> {
    return this.userMedService.findAll();
  }

  @Get('available/user/:userId')
  async getActiveAndAvailableByUser(
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<UserMedication[]> {
    return this.userMedService.getActiveAndAvailableByUser(userId);
  }

  @Get('user/:userId')
  async getByUserId(@Param('userId', ParseIntPipe) userId: number): Promise<UserMedication[]> {
    return this.userMedService.getByUserId(userId);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<UserMedication> {
    return this.userMedService.findOne(id);
  }

  @Post()
  async create(@Body() dto: CreateUserMedicationDto): Promise<UserMedication> {
    return this.userMedService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserMedicationDto,
  ): Promise<UserMedication> {
    return this.userMedService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.userMedService.remove(id);
  }

  @Put(':id/confirm-donation')
  async confirmDonation(@Param('id', ParseIntPipe) id: number): Promise<UserMedication> {
    return this.userMedService.confirmDonation(id);
  }

  @Put(':id/cancel-donation')
  async cancelDonation(@Param('id', ParseIntPipe) id: number): Promise<UserMedication> {
    return this.userMedService.cancelDonation(id);
  }

  @Post('test-expiry-check')
  async testExpiryCheck() {
    await this.userMedService.checkAndHandleExpiredMedications();
    return { message: 'Expiry check completed' };
  }
}

