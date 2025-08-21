import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MySqlDriver } from '@mikro-orm/mysql';
import { TransactionalModule } from './transactional/transactional.module';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    MikroOrmModule.forRoot({
      entities: ['./dist/entity'],
      entitiesTs: ['./src/entity'],
      dbName: 'mikroorm',
      port: 3308,
      driver: MySqlDriver,
      debug: ['query', 'query-params'],
    }),
    EventEmitterModule.forRoot(),
    TransactionalModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
