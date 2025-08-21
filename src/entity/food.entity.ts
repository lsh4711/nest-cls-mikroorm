import { Entity, PrimaryKey } from '@mikro-orm/core';

@Entity()
export class Food {
  @PrimaryKey()
  id!: number;
}
