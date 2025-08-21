import { Controller, Get } from '@nestjs/common';
import { EntityManager, MikroORM } from '@mikro-orm/mysql';
import { Food } from './entity/food.entity';
import { Propagation, Transactional } from '@nestjs-cls/transactional';
import { TransactionalAdapterMikroOrm } from './TransactionalAdapterMikroOrm';

@Controller()
export class AppController {
  constructor(
    private readonly orm: MikroORM,
    private readonly em: EntityManager,
  ) {}

  @Get('hello')
  hello() {
    return 'hello';
  }

  @Get('init-db')
  async initDatabase() {
    await this.orm.schema.refreshDatabase();
    return 'ok';
  }

  @Transactional()
  @Get('test')
  async test() {
    await this.shouldBeCommit();
    await this.shouldBeRollback();

    throw new Error('test');

    return 'ok';
  }

  @Transactional(Propagation.RequiresNew)
  private async shouldBeCommit() {
    console.log('shouldBeCommit');
    await this.em.persistAndFlush(new Food());
  }

  @Transactional<TransactionalAdapterMikroOrm>({
    readOnly: false,
  })
  private async shouldBeRollback() {
    console.log('shouldBeRollback');
    await this.em.persistAndFlush(new Food());
  }
}
