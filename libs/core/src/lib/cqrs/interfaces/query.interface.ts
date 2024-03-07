export interface IQuery {
  readonly _type?: string;
  readonly [key: string]: unknown;
}

export interface IQueryHandler<TQuery extends object, TResult = unknown> {
  execute(query: TQuery): Promise<TResult>;
}
