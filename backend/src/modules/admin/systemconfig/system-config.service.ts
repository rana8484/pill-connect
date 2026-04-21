import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemConfig } from './system-config.entity';

@Injectable()
export class SystemConfigService {
  constructor(
    @InjectRepository(SystemConfig)
    private readonly configRepository: Repository<SystemConfig>,
  ) {}

  async getAllConfigs(): Promise<SystemConfig[]> {
    return this.configRepository.find();
  }

  async getConfigBackUp(): Promise<SystemConfig | null> {
    const config = await this.configRepository.findOne({ where: {} });
    return config || null;
  }

  async getConfig(): Promise<SystemConfig> {
    let config = await this.configRepository.findOne({ where: {} });
    
    if (!config) {
      config = this.configRepository.create({
        allowNewRegistrations: true,
        allowDonations: true,
      });
      config = await this.configRepository.save(config);
    }
    
    return config;
  }

  async create(configData: Partial<SystemConfig>): Promise<SystemConfig> {
    const config = this.configRepository.create(configData);
    return await this.configRepository.save(config);
  }

  async deleteConfig(id: number): Promise<void> {
    await this.configRepository.delete(id);
  }

  async updateConfig(configData: Partial<SystemConfig>): Promise<SystemConfig> {
    let config = await this.configRepository.findOne({ where: {} });
    
    if (!config) {
      config = this.configRepository.create(configData);
    } else {
      Object.assign(config, configData);
    }
    
    return await this.configRepository.save(config);
  }

  async canRegisterNewUsers(): Promise<boolean> {
    const config = await this.getConfig(); 
    return config.allowNewRegistrations;
  }

  async canMakeDonations(): Promise<boolean> {
    const config = await this.getConfig(); 
    return config.allowDonations;
  }
}

