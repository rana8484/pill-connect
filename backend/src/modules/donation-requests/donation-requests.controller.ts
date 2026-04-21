import { Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { DonationRequestsService } from './donation-requests.service';
import { CreateDonationRequestDto } from './dto/create-donation-request.dto';
import { UpdateDonationStatusDto } from './dto/update-donation-status.dto';

@Controller('donation-requests')
export class DonationRequestsController {
  constructor(private readonly donationRequestsService: DonationRequestsService) {}

  @Get()
  getAllRequests() {
    return this.donationRequestsService.getAllRequests();
  }

  @Get('pharmacy/:pharmacyId')
  getByPharmacy(@Param('pharmacyId', ParseIntPipe) pharmacyId: number) {
    return this.donationRequestsService.getRequestsByPharmacy(pharmacyId);
  }

  @Post()
  createRequest(@Body() dto: CreateDonationRequestDto) {
    return this.donationRequestsService.createRequest(dto);
  }

  @Put(':id/status')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDonationStatusDto,
  ) {
    return this.donationRequestsService.updateStatus(id, dto.status);
  }

  @Delete(':id')
  deleteRequest(@Param('id', ParseIntPipe) id: number) {
    return this.donationRequestsService.deleteRequest(id);
  }

  @Get('user/:userId/new-accepted')
  getNewlyAcceptedByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.donationRequestsService.getNewlyAcceptedByUser(userId);
  }
}
