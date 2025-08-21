import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MySqlDriver } from '@mikro-orm/mysql';
import { ClsModule } from 'nestjs-cls';
import { TransactionalAdapterMikroOrm } from './TransactionalAdapterMikroOrm';

@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      plugins: [TransactionalAdapterMikroOrm.initPlugin()],
    }),
    MikroOrmModule.forRoot({
      entities: ['./dist/entity'],
      entitiesTs: ['./src/entity'],
      dbName: 'mikroorm',
      port: 3308,
      driver: MySqlDriver,
      debug: ['query', 'query-params'],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
