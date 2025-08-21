import { Controller, Get } from '@nestjs/common';
import { Propagation, Transactional } from '@nestjs-cls/transactional';
import { OnEvent } from '@nestjs/event-emitter';
import { TxEventEmitter } from './transactional/TxEventEmitter';

@Controller()
export class AppController {
  constructor(private readonly txEventEmitter: TxEventEmitter) {}

  @Get('hello')
  hello() {
    return 'hello';
  }

  @Transactional()
  @Get('event')
  async event() {
    this.txEventEmitter.reserve('food.created', 1);
    this.txEventEmitter.reserve('food.created', 2);
    await this.shouldBeCommitAndEmit();
    this.txEventEmitter.reserve('food.created', 5);

    throw new Error('test');

    return 'ok';
  }

  @Transactional(Propagation.RequiresNew)
  // eslint-disable-next-line @typescript-eslint/require-await
  async shouldBeCommitAndEmit() {
    this.txEventEmitter.reserve('food.created', 3);
    this.txEventEmitter.reserve('food.created', 4);
    return 'event2';
  }

  @OnEvent('food.created')
  handleEvent(id: number) {
    console.log(`handle event${id}`);
  }
}
