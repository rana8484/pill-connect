import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PharmaciesService } from './pharmacies.service';
import { PharmaciesController } from './pharmacies.controller';
import { Pharmacy } from './pharmacy.entity';
import { AdminModule } from '../admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pharmacy]),
    AdminModule, 
  ],
  providers: [PharmaciesService],
  controllers: [PharmaciesController],
  exports: [PharmaciesService],
})
export class PharmaciesModule {}
