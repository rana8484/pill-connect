import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

import { UsersModule } from './modules/users/users.module';
import { PharmaciesModule } from './modules/pharmacies/pharmacies.module';
import { UserMedicationsModule } from './modules/user-medications/user-medications.module';
import { PharmacyMedicationsModule } from './modules/pharmacy-medications/pharmacy-medications.module';
import { AuthModule } from './modules/auth/authModule';
import { DonationRequestsModule } from './modules/donation-requests/donation-requests.module';
import { AdminModule } from './modules/admin/admin.module'; 
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SchedulerModule } from './modules/scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      playground: true,
      context: ({ req }) => ({ req }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<number>('DB_PORT', 5432)),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASS', 'PRoot12gres'),
        database: config.get<string>('DB_NAME', 'pill_connect'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    ScheduleModule.forRoot(),

    AuthModule, 
    UsersModule,
    PharmaciesModule,
    UserMedicationsModule,
    PharmacyMedicationsModule,
    DonationRequestsModule,
    AdminModule,
    NotificationsModule,
    SchedulerModule,
  ],
})
export class AppModule {}
