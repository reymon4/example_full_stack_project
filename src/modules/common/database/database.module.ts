import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {Person} from '../../customer/entity/person.entity';
import {Customer} from '../../customer/entity/customer.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST').trim(),
        port: Number(configService.getOrThrow<string>('DB_PORT')),
        username: configService.getOrThrow<string>('DB_USERNAME').trim(),
        password: configService.getOrThrow<string>('DB_PASSWORD').trim(),
        database: configService.getOrThrow<string>('DB_NAME').trim(),
        entities: [Person, Customer],
        synchronize: true,
      }),
    }),
  ],
})
export class DatabaseModule {
    constructor(private readonly connection: DataSource) {

    }
}
