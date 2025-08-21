import { Global, Module } from '@nestjs/common';
import { ClsModule } from 'nestjs-cls';

import { TransactionalAdapterMikroOrm } from './TransactionalAdapterMikroOrm';
import { TxEventEmitter } from './TxEventEmitter';

@Global()
@Module({
  imports: [
    ClsModule.forRoot({ plugins: [TransactionalAdapterMikroOrm.initPlugin()] }),
  ],
  providers: [TxEventEmitter],
  exports: [TxEventEmitter],
})
export class TransactionalModule {}
