import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './user.entity';
import { AdminModule } from '../admin/admin.module';
import { AuthModule } from '../auth/authModule';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    AuthModule, 
    AdminModule, 
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
