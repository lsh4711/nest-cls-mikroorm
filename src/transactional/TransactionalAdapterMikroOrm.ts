import { EntityManager, TransactionOptions } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  ClsPluginTransactional,
  TransactionalAdapter,
} from '@nestjs-cls/transactional';
import { ClsPlugin } from 'nestjs-cls';

import { TxEventEmitterSingleton } from './TxEventEmitter';

export class TransactionalAdapterMikroOrm
  implements
    TransactionalAdapter<EntityManager, EntityManager, TransactionOptions>
{
  connectionToken = EntityManager;
  defaultTxOptions?: TransactionOptions;

  private constructor(defaultTxOptions?: TransactionOptions) {
    this.defaultTxOptions = defaultTxOptions;
  }

  static initPlugin(defaultTxOptions?: TransactionOptions): ClsPlugin {
    return new ClsPluginTransactional({
      imports: [MikroOrmModule],
      adapter: new TransactionalAdapterMikroOrm(defaultTxOptions),
    });
  }

  optionsFactory = (em: EntityManager) => ({
    wrapWithTransaction: async (
      options: TransactionOptions,
      fn: (...args: any[]) => Promise<unknown>,
      setClient: (client?: EntityManager) => void,
    ) => {
      if (fn.constructor.name !== 'AsyncFunction') {
        throw new Error('@Transactional() should be use with async functions');
      }

      const txEventEmitter = TxEventEmitterSingleton.singleton();
      const tx = em.getTransactionContext<EntityManager>();

      em.resetTransactionContext();

      const callback = async () => {
        const promise = em.transactional((client) => {
          setClient(client);
          return fn();
        }, options);

        return promise
          .then((r) => {
            txEventEmitter.onTxSuccess();
            return r;
          })
          .catch((e) => {
            txEventEmitter.onTxFailed();
            throw e;
          });
      };

      return txEventEmitter
        .runWithEventQueue(callback)
        .finally(() => em.setTransactionContext(tx));
    },
    getFallbackInstance: () => em,
  });
}
