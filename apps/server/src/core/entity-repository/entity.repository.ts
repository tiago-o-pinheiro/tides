import { Prisma, type PrismaClient } from '@prisma/client'
import { prisma } from '../../services/db/prisma'

export type ModelName =
  | 'user'
  | 'moodEntry'
  | 'dreamEntry'
  | 'dreamLabelMention'
  | 'essayState'
  | 'session'
  | 'insightItem'
  | 'subscriptionAudit'
  | 'glimpseEvent'
  | 'userMemoryFact'
  | 'threadChoice'
  | 'userLabel'
  | 'labelMention'
  | 'entryReply'
  | 'memoryBackfillRun'
  | 'questionSetResponse'
  | 'emailAuthToken'
  | 'clientSighting'
  | 'aiUsageDay'
  | 'metricDay'
  | 'weeklySkyImage'
  | 'voiceUsageDay'
  | 'voiceGlobalDay'
  | 'voiceLease'

type Delegate<TModel extends ModelName> = PrismaClient[TModel]

type DelegateArg<
  TModel extends ModelName,
  TMethod extends keyof Delegate<TModel>,
> = Delegate<TModel>[TMethod] extends (args: infer A) => unknown ? A : never

type DelegateReturn<
  TModel extends ModelName,
  TMethod extends keyof Delegate<TModel>,
> = Delegate<TModel>[TMethod] extends (args: never) => infer R ? Awaited<R> : never

type FindUniqueArgs<TModel extends ModelName> = DelegateArg<TModel, 'findUnique'>
type FindFirstArgs<TModel extends ModelName> = DelegateArg<TModel, 'findFirst'>
type FindManyArgs<TModel extends ModelName> = DelegateArg<TModel, 'findMany'>
type CreateArgs<TModel extends ModelName> = DelegateArg<TModel, 'create'>
type CreateManyAndReturnArgs<TModel extends ModelName> = DelegateArg<TModel, 'createManyAndReturn'>
type UpdateArgs<TModel extends ModelName> = DelegateArg<TModel, 'update'>
type UpdateManyArgs<TModel extends ModelName> = DelegateArg<TModel, 'updateMany'>
type UpsertArgs<TModel extends ModelName> = DelegateArg<TModel, 'upsert'>
type DeleteArgs<TModel extends ModelName> = DelegateArg<TModel, 'delete'>
type DeleteManyArgs<TModel extends ModelName> = DelegateArg<TModel, 'deleteMany'>
type CountArgs<TModel extends ModelName> = DelegateArg<TModel, 'count'>

type FindUniqueReturn<TModel extends ModelName> = DelegateReturn<TModel, 'findUnique'>
type FindFirstReturn<TModel extends ModelName> = DelegateReturn<TModel, 'findFirst'>
type FindManyReturn<TModel extends ModelName> = DelegateReturn<TModel, 'findMany'>
type CreateReturn<TModel extends ModelName> = DelegateReturn<TModel, 'create'>
type CreateManyAndReturnReturn<TModel extends ModelName> = DelegateReturn<
  TModel,
  'createManyAndReturn'
>
type UpdateReturn<TModel extends ModelName> = DelegateReturn<TModel, 'update'>
type UpdateManyReturn<TModel extends ModelName> = DelegateReturn<TModel, 'updateMany'>
type UpsertReturn<TModel extends ModelName> = DelegateReturn<TModel, 'upsert'>
type DeleteReturn<TModel extends ModelName> = DelegateReturn<TModel, 'delete'>
type DeleteManyReturn<TModel extends ModelName> = DelegateReturn<TModel, 'deleteMany'>
type CountReturn<TModel extends ModelName> = DelegateReturn<TModel, 'count'>

export type TransactionClient = Prisma.TransactionClient

export class EntityRepository<TModel extends ModelName, TInclude extends Record<string, unknown>> {
  protected readonly modelName: TModel
  protected readonly include: TInclude

  constructor(modelName: TModel, include: TInclude) {
    this.modelName = modelName
    this.include = include
  }

  protected delegate(client: PrismaClient | TransactionClient = prisma): Delegate<TModel> {
    return (client as PrismaClient)[this.modelName] as unknown as Delegate<TModel>
  }

  getUnique = (
    args: FindUniqueArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<FindUniqueReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      findUnique: (a: FindUniqueArgs<TModel>) => Promise<FindUniqueReturn<TModel>>
    }
    return delegate.findUnique(args)
  }

  getOne = (
    args: FindFirstArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<FindFirstReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      findFirst: (a: FindFirstArgs<TModel>) => Promise<FindFirstReturn<TModel>>
    }
    return delegate.findFirst(args)
  }

  getMany = (
    args: FindManyArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<FindManyReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      findMany: (a: FindManyArgs<TModel>) => Promise<FindManyReturn<TModel>>
    }
    return delegate.findMany(args)
  }

  create = (
    args: CreateArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<CreateReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      create: (a: CreateArgs<TModel>) => Promise<CreateReturn<TModel>>
    }
    return delegate.create(args)
  }

  createManyAndReturn = (
    args: CreateManyAndReturnArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<CreateManyAndReturnReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      createManyAndReturn: (
        a: CreateManyAndReturnArgs<TModel>,
      ) => Promise<CreateManyAndReturnReturn<TModel>>
    }
    return delegate.createManyAndReturn(args)
  }

  update = (
    args: UpdateArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<UpdateReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      update: (a: UpdateArgs<TModel>) => Promise<UpdateReturn<TModel>>
    }
    return delegate.update(args)
  }

  updateMany = (
    args: UpdateManyArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<UpdateManyReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      updateMany: (a: UpdateManyArgs<TModel>) => Promise<UpdateManyReturn<TModel>>
    }
    return delegate.updateMany(args)
  }

  upsert = (
    args: UpsertArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<UpsertReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      upsert: (a: UpsertArgs<TModel>) => Promise<UpsertReturn<TModel>>
    }
    return delegate.upsert(args)
  }

  delete = (
    args: DeleteArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<DeleteReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      delete: (a: DeleteArgs<TModel>) => Promise<DeleteReturn<TModel>>
    }
    return delegate.delete(args)
  }

  deleteMany = (
    args: DeleteManyArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<DeleteManyReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      deleteMany: (a: DeleteManyArgs<TModel>) => Promise<DeleteManyReturn<TModel>>
    }
    return delegate.deleteMany(args)
  }

  count = (
    args: CountArgs<TModel>,
    client?: PrismaClient | TransactionClient,
  ): Promise<CountReturn<TModel>> => {
    const delegate = this.delegate(client) as unknown as {
      count: (a: CountArgs<TModel>) => Promise<CountReturn<TModel>>
    }
    return delegate.count(args)
  }

  transaction = <TResult>(fn: (tx: TransactionClient) => Promise<TResult>): Promise<TResult> => {
    return prisma.$transaction(fn)
  }
}
