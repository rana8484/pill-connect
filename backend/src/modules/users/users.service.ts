import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find({ relations: ['medications'] });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['medications'],
    });
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    return user;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const user = this.userRepository.create(createUserDto);

      if (createUserDto.password) {
        user.password = await bcrypt.hash(createUserDto.password, 10);
      }

      return await this.userRepository.save(user);
    } catch (error: any) {
      if (error.code === '23505') { 
        if (error.detail?.includes('email')) {
          throw new BadRequestException('Email already exists');
        }
        if (error.detail?.includes('phone')) {
          throw new BadRequestException('Phone number already exists');
        }
        throw new BadRequestException('Duplicate field value detected');
      }
      throw error;
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    const { fullName, email, phone, currentPassword, newPassword } = updateUserDto;

    try {
      if (currentPassword && newPassword) {
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) throw new BadRequestException('Current password is incorrect');

        user.password = await bcrypt.hash(newPassword, 10);
      }

      if (fullName) user.fullName = fullName;
      if (email) user.email = email;
      if (phone) user.phone = phone;

      return await this.userRepository.save(user);
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.detail?.includes('email')) {
          throw new BadRequestException('Email already exists');
        }
        if (error.detail?.includes('phone')) {
          throw new BadRequestException('Phone number already exists');
        }
        throw new BadRequestException('Duplicate field value detected');
      }
      throw error;
    }
  }


  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }
}

