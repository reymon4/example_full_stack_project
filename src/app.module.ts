import {Module} from '@nestjs/common';

import { CustomerModule } from './modules/customer/customer.module';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './modules/common/common.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV
        ? `.${process.env.NODE_ENV}.env`
        : '.development.env',
    }),
    CustomerModule,
    CommonModule,
  ],
})
export class AppModule {}