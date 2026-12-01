import { StatusCodes } from 'http-status-codes'
import { ACCEPTED_LEGAL_DOCUMENTS_VERSIONS, LEGAL_DOCUMENTS_VERSION, type Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { UserRepository } from '../../auth/repositories/user.repository'
import { type UserPublic } from '../schemas/user.schema'
import { GetMeUseCase } from './get-me.use-case'

export type TermsRecord = {
  readonly termsAcceptedVersion: string | null
  readonly termsDeclinedAt: Date | null
}

export type TermsStore = {
  read(userId: string): Promise<TermsRecord | null>
  accept(userId: string, version: string, now: Date): Promise<void>
  clearDecline(userId: string): Promise<void>
  decline(userId: string, now: Date): Promise<void>
}

class PrismaTermsStore implements TermsStore {
  private readonly users = new UserRepository()

  read = async (userId: string): Promise<TermsRecord | null> => {
    const user = await this.users.getUnique({
      where: { id: userId },
      select: { termsAcceptedVersion: true, termsDeclinedAt: true },
    })
    return user ?? null
  }

  accept = async (userId: string, version: string, now: Date): Promise<void> => {
    await this.users.update({
      where: { id: userId },
      data: { termsAcceptedVersion: version, termsAcceptedAt: now, termsDeclinedAt: null },
    })
  }

  clearDecline = async (userId: string): Promise<void> => {
    await this.users.update({ where: { id: userId }, data: { termsDeclinedAt: null } })
  }

  decline = async (userId: string, now: Date): Promise<void> => {
    await this.users.update({ where: { id: userId }, data: { termsDeclinedAt: now } })
  }
}

export type RecordTermsDeps = {
  readonly terms: TermsStore
  readonly now: () => Date
  readonly acceptedVersions?: readonly string[] | undefined
  readonly readUser: (userId: string) => Promise<UserPublic>
}

export class RecordTermsUseCase {
  constructor(
    private readonly deps: RecordTermsDeps = {
      terms: new PrismaTermsStore(),
      now: () => new Date(),
      readUser: new GetMeUseCase().execute,
    },
  ) {}

  execute = async (userId: string, input: Models.RecordTermsInput): Promise<UserPublic> => {
    const record = await this.deps.terms.read(userId)
    if (record === null) {
      throw new DomainError({
        code: 'USER_NOT_FOUND',
        message: 'Your account could not be found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }
    if (input.decision === 'accepted') await this.accept(userId, input.version, record)
    else await this.decline(userId, record)
    return this.deps.readUser(userId)
  }

  private accept = async (userId: string, version: string, record: TermsRecord): Promise<void> => {
    const acceptedVersions = this.deps.acceptedVersions ?? ACCEPTED_LEGAL_DOCUMENTS_VERSIONS
    const sentRank = acceptedVersions.indexOf(version)
    if (sentRank === -1) {
      throw new DomainError({
        code: 'TERMS_VERSION_OUTDATED',
        message: 'These documents are no longer current.',
        statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
      })
    }
    const standingRank = acceptedVersions.indexOf(record.termsAcceptedVersion ?? '')
    const standingIsSameOrNewer = standingRank !== -1 && standingRank <= sentRank
    if (standingIsSameOrNewer && sentRank !== 0) {
      if (record.termsDeclinedAt !== null) await this.deps.terms.clearDecline(userId)
      return
    }
    if (standingIsSameOrNewer && record.termsDeclinedAt === null) return
    await this.deps.terms.accept(userId, version, this.deps.now())
  }

  private decline = async (userId: string, record: TermsRecord): Promise<void> => {
    if (record.termsAcceptedVersion === LEGAL_DOCUMENTS_VERSION) return
    if (record.termsDeclinedAt !== null) return
    await this.deps.terms.decline(userId, this.deps.now())
  }
}
