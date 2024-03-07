import { Injectable } from '@nestjs/common';
import type { IQuery, IQueryHandler } from './interfaces/query.interface';

@Injectable()
export class QueryBus {
  private handlers = new Map<string, IQueryHandler<any, any>>();

  register<TQuery extends IQuery>(
    queryClass: string,
    handler: IQueryHandler<TQuery>,
  ) {
    this.handlers.set(queryClass, handler);
  }

  async execute<TQuery extends IQuery, TResult = any>(
    query: TQuery,
  ): Promise<TResult> {
    const handler = this.handlers.get(query.constructor.name);
    if (!handler) {
      throw new Error(
        `No handler registered for query: ${query.constructor.name}`,
      );
    }
    return handler.execute(query);
  }
}
