import { Value } from '@sinclair/typebox/value'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { StatusCodes } from 'http-status-codes'
import type {
  MoodEntry as PrismaMoodEntry,
  WeatherSnapshot as PrismaWeatherSnapshot,
} from '@prisma/client'
import { Models, isSunLightBucket } from '@tides/models'
import { dictionaries, normalizeLocale } from '@tides/translations'
import { DomainError } from '../../../core/errors/domain-error'
import {
  MoodEntryInclude,
  MoodEntryRepository,
} from '../../mood-entry/repositories/mood-entry.repository'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { ClientSightingRepository } from '../../auth/repositories/client-sighting.repository'
import { UserRepository } from '../../auth/repositories/user.repository'
import { readAwarenessConsent } from '../../awareness/adapters/awareness-consent.adapter'
import { PrismaAwarenessRepository } from '../../awareness/repositories/awareness.repository'
import { PrismaAwarenessOpportunityRepository } from '../../awareness/repositories/awareness-opportunity.repository'
import { PrismaAwarenessStateRepository } from '../../awareness/repositories/awareness-state.repository'
import { DayPageExportRepository } from '../repositories/day-page-export.repository'
import { DreamEntryRepository } from '../../dream-entry/repositories/dream-entry.repository'
import { EssayStateRepository } from '../../essays/repositories/essay-state.repository'
import { InsightItemRepository } from '../../insights/repositories/insight-item.repository'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { readConsentRecord } from '../../questions/adapters/questions-consent.adapter'
import { readStoredAnswers } from '../../questions/adapters/stored-answers.adapter'
import { QuestionSetResponseRepository } from '../../questions/repositories/question-set-response.repository'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { questionsConfig } from '../../../services/questions/config'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'

type MoodEntryWithWeather = PrismaMoodEntry & {
  weatherSnapshot?: PrismaWeatherSnapshot | null
}

const readMemoryFactList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

const readMemoryOpenThread = (value: unknown): { label: string; feeling: string } | null => {
  if (value === null || typeof value !== 'object') return null
  const obj = value as { label?: unknown; feeling?: unknown }
  if (typeof obj.label !== 'string' || typeof obj.feeling !== 'string') return null
  return { label: obj.label, feeling: obj.feeling }
}

export class ExportMeUseCase {
  private readonly userRepository = new UserRepository()
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly dreamEntryRepository = new DreamEntryRepository()
  private readonly essayStateRepository = new EssayStateRepository()
  private readonly insightItemRepository = new InsightItemRepository()
  private readonly userMemoryFactRepository = new UserMemoryFactRepository()
  private readonly questionSetResponseRepository = new QuestionSetResponseRepository()
  private readonly awarenessRepository = new PrismaAwarenessRepository()
  private readonly awarenessStateRepository = new PrismaAwarenessStateRepository()
  private readonly awarenessOpportunityRepository = new PrismaAwarenessOpportunityRepository()
  private readonly clientSightingRepository = new ClientSightingRepository()
  private readonly dayPageExportRepository = new DayPageExportRepository()

  execute = async (userId: string): Promise<Models.UserExport> => {
    const user = await this.userRepository.getUnique({ where: { id: userId } })
    if (!user) {
      throw new DomainError({
        code: 'USER_NOT_FOUND',
        message: 'Your account could not be found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    const entries = (await this.moodEntryRepository.getMany({
      where: { userId },
      orderBy: { capturedAt: 'desc' },
      include: MoodEntryInclude,
    })) as MoodEntryWithWeather[]

    const dreams = await this.dreamEntryRepository.getMany({
      where: { userId },
      orderBy: { localDayKey: 'desc' },
    })

    const essayStates = await this.essayStateRepository.getMany({
      where: { userId },
      orderBy: { essayId: 'asc' },
    })

    const insights = await this.insightItemRepository.getMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    })

    const memoryFacts = await this.userMemoryFactRepository.getMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    const questionSetResponses = await this.questionSetResponseRepository.forUser(userId)

    const awarenessHypotheses = await this.awarenessRepository.loadHypotheses(userId)
    const awarenessClaims = await this.awarenessRepository.loadClaims(userId)
    const awarenessState = await this.awarenessStateRepository.load(userId)
    const awarenessOpportunities = await this.awarenessOpportunityRepository.loadAll(userId)
    const clientSightings = await this.clientSightingRepository.getMany({
      where: { userId },
      orderBy: [{ lastSeenAt: 'desc' }, { appVersion: 'desc' }],
      select: { platform: true, appVersion: true, firstSeenAt: true, lastSeenAt: true },
    })

    const labels = await this.dayPageExportRepository.loadLabels(userId)
    const threadChoices = await this.dayPageExportRepository.loadThreadChoices(userId)
    const entryReplies = await this.dayPageExportRepository.loadEntryReplies(userId)

    const questionsConsent = readConsentRecord(user)
    const awarenessConsent = readAwarenessConsent(user)

    const exportedUser = Value.Encode(Models.ExportUser, {
      id: user.id,
      email: user.email,
      language: normalizeLocale(user.language),
      theme: user.theme,
      createdAt: user.createdAt.toISOString(),
      locationLabel: user.locationLabel ?? null,
      locationLat: user.locationLat ?? null,
      locationLng: user.locationLng ?? null,
      birthDate: user.birthDate ? user.birthDate.toISOString().slice(0, 10) : null,
      birthTime: user.birthTime ?? null,
      birthPlace: user.birthPlace ?? null,
      birthPlaceLat: user.birthPlaceLat ?? null,
      birthPlaceLng: user.birthPlaceLng ?? null,
      natalChart: (user.natalChart as Record<string, unknown> | null) ?? null,
      name: user.name ?? null,
      onboardedAt: user.onboardedAt ? user.onboardedAt.toISOString() : null,
      aiReflectionsEnabled: user.aiReflectionsEnabled,
      resurfacingEnabled: user.resurfacingEnabled ?? true,
      astrologyEnabled: effectiveAstrologyEnabled(user),
      dreamJournalEnabled: user.dreamJournalEnabled,
      awarenessConsent: {
        standing: awarenessConsent.standing,
        grantedAt: awarenessConsent.grantedAt ? awarenessConsent.grantedAt.toISOString() : null,
        version: awarenessConsent.version,
        locale: awarenessConsent.locale,
        withdrawnAt: awarenessConsent.withdrawnAt
          ? awarenessConsent.withdrawnAt.toISOString()
          : null,
      },
      awarenessIntroShownAt: user.awarenessIntroShownAt
        ? user.awarenessIntroShownAt.toISOString()
        : null,
      termsAcceptedVersion: user.termsAcceptedVersion ?? null,
      termsAcceptedAt: user.termsAcceptedAt ? user.termsAcceptedAt.toISOString() : null,
      termsDeclinedAt: user.termsDeclinedAt ? user.termsDeclinedAt.toISOString() : null,
      isPremium: effectiveIsPremium(user),
      trialEndsAt: user.trialEndsAt ? user.trialEndsAt.toISOString() : null,
      paywallEnabled: tidesPlusConfig.paywallEnabled(),
      questionsEnabled: questionsConfig.enabled(),
      entryCount: entries.length,
      reflectionLens: user.reflectionLens ?? 'gestalt',
      roomSkyExcluded: user.roomSkyExcluded ?? null,
      questionsConsentStanding: questionsConsent.standing,
      questionsConsentAt: questionsConsent.decidedAt,
      questionsConsentVersion: questionsConsent.version,
    })

    const exportedEntries = entries.map((entry) => {
      const weather = entry.weatherSnapshot
      const keptAMood = hasMood(entry)
      return Value.Encode(Models.ExportEntry, {
        id: entry.id,
        intensity: keptAMood ? entry.intensity : null,
        descriptor: keptAMood ? entry.descriptor : null,
        reflection: entry.reflection,
        capturedAt: entry.capturedAt.toISOString(),
        moonPhase: (entry.moonPhase as Models.MoonPhaseSnapshot | null) ?? null,
        astroSnapshot: (entry.astroSnapshot as Record<string, unknown> | null) ?? null,
        weather: weather
          ? {
              temperatureC: weather.temperatureC,
              apparentTemperatureC: weather.apparentTemperatureC,
              weatherCode: weather.weatherCode,
              cloudCoverPct: weather.cloudCoverPct,
              precipitationMm: weather.precipitationMm,
              humidityPct: weather.humidityPct,
              pressureHpa: weather.pressureHpa,
              windSpeedMs: weather.windSpeedMs,
              isDay: weather.isDay,
              uvIndexMax: weather.uvIndexMax,
              sunriseAt: weather.sunriseAt ? weather.sunriseAt.toISOString() : null,
              sunsetAt: weather.sunsetAt ? weather.sunsetAt.toISOString() : null,
            }
          : null,
        safetyFlag: entry.safetyFlag === true,
        createdAt: entry.createdAt.toISOString(),
        updatedAt: entry.updatedAt.toISOString(),
        lightBucket: isSunLightBucket(entry.lightBucket) ? entry.lightBucket : null,
        placeLabel: entry.placeLabel ?? null,
        placeLat: entry.placeLat ?? null,
        placeLng: entry.placeLng ?? null,
      })
    })

    const exportedDreams = dreams.map((dream) =>
      Value.Encode(Models.ExportDream, {
        safetyFlag: dream.safetyFlag ?? null,
        screenedAt: dream.screenedAt?.toISOString() ?? null,
        memoryPromptVersion: dream.labelledTextHash
          ? (dream.memoryPromptVersion?.split(':')[0] ?? null)
          : null,
        id: dream.id,
        localDayKey: dream.localDayKey,
        capturedAt: dream.capturedAt.toISOString(),
        moodSlot: dream.moodSlot,
        descriptor: dream.descriptor,
        text: dream.text,
        createdAt: dream.createdAt.toISOString(),
        updatedAt: dream.updatedAt.toISOString(),
      }),
    )

    const exportedEssayStates = essayStates.map((state) =>
      Value.Encode(Models.ExportEssayState, {
        essayId: state.essayId,
        pinnedAt: state.pinnedAt ? state.pinnedAt.toISOString() : null,
        dismissedAt: state.dismissedAt ? state.dismissedAt.toISOString() : null,
        releasedAt: state.releasedAt ? state.releasedAt.toISOString() : null,
      }),
    )

    const exportedInsights = insights.map((insight) =>
      Value.Encode(Models.ExportInsight, {
        id: insight.id,
        moodEntryId: insight.moodEntryId,
        cadence: insight.cadence,
        source: insight.source,
        locale: insight.locale,
        title: insight.title,
        body: insight.body,
        contextJson: insight.contextJson,
        ...(insight.readingJson !== null ? { readingJson: insight.readingJson } : {}),
        weeklyWindowKey: insight.weeklyWindowKey,
        civilDayKey: insight.civilDayKey,
        templateId: insight.templateId,
        createdAt: insight.createdAt.toISOString(),
      }),
    )

    const exportedMemoryFacts = memoryFacts.map((fact) =>
      Value.Encode(Models.ExportMemoryFact, {
        moodEntryId: fact.moodEntryId,
        keywords: readMemoryFactList(fact.keywords),
        moodSignal: fact.moodSignal ?? null,
        themes: readMemoryFactList(fact.themes),
        openThread: readMemoryOpenThread(fact.openThread),
        lens: fact.lens ?? null,
        createdAt: fact.createdAt.toISOString(),
      }),
    )

    const exportedQuestionSetResponses = questionSetResponses.map((response) =>
      Value.Encode(Models.ExportQuestionSetResponse, {
        outcome: response.outcome,
        itemSetVersion: response.itemSetVersion,
        consentVersion: response.consentVersion,
        answers: readStoredAnswers(response.answers),
        createdAt: response.createdAt.toISOString(),
      }),
    )

    const exportedAwarenessHypotheses = awarenessHypotheses.map((hypothesis) =>
      Value.Encode(Models.ExportAwarenessHypothesis, {
        key: hypothesis.key,
        kind: hypothesis.kind,
        statementKey: hypothesis.statementKey,
        params: { ...hypothesis.params },
        status: hypothesis.status,
        level: hypothesis.confidence.level,
        probability: hypothesis.confidence.probability,
        support: hypothesis.support,
        validFrom: hypothesis.validFrom,
        invalidAt: hypothesis.invalidAt,
        recordedAt: hypothesis.recordedAt,
        expiredAt: hypothesis.expiredAt,
        lastSeenAt: hypothesis.lastSeenAt,
        evidenceIds: hypothesis.evidence.map((entry) => entry.id),
        basedOn: [...hypothesis.basedOn],
      }),
    )

    const exportedAwarenessOpportunities = awarenessOpportunities.map((opportunity) =>
      Value.Encode(Models.ExportAwarenessOpportunity, {
        key: opportunity.key,
        type: opportunity.type,
        localDay: opportunity.localDay,
        status: opportunity.status,
        createdAt: opportunity.createdAt.toISOString(),
      }),
    )

    const exportedAwarenessClaims = awarenessClaims.map((claim) =>
      Value.Encode(Models.ExportAwarenessClaim, {
        hypothesisKey: claim.hypothesisKey,
        verdict: claim.verdict,
        actor: claim.actor,
        at: claim.at,
      }),
    )

    const exportedAwarenessState =
      awarenessState === null
        ? null
        : Value.Encode(Models.ExportAwarenessState, {
            associationsRunDay: awarenessState.associationsRunDay,
            echoesDay: awarenessState.echoesDay,
            echoesKey: awarenessState.echoesKey,
            previousEchoesKey: awarenessState.previousEchoesKey,
            updatedAt: awarenessState.updatedAt.toISOString(),
          })

    const locale = normalizeLocale(user.language)

    return Value.Encode(Models.UserExport, {
      exportedAt: new Date().toISOString(),
      version: 2,
      user: exportedUser,
      entries: exportedEntries,
      dreams: exportedDreams,
      essayStates: exportedEssayStates,
      insights: exportedInsights,
      memoryFacts: exportedMemoryFacts,
      questionSetResponses: exportedQuestionSetResponses,
      awarenessHypotheses: exportedAwarenessHypotheses,
      awarenessClaims: exportedAwarenessClaims,
      awarenessState: exportedAwarenessState,
      awarenessOpportunities: exportedAwarenessOpportunities,
      clientSightings: clientSightings.map((sighting) =>
        Value.Encode(Models.ExportClientSighting, {
          platform: sighting.platform,
          appVersion: sighting.appVersion,
          firstSeenAt: sighting.firstSeenAt.toISOString(),
          lastSeenAt: sighting.lastSeenAt.toISOString(),
        }),
      ),
      fieldNotes: {
        safetyFlag: dictionaries[locale]['export.field-notes.safety-flag'],
      },
      labels: labels.map((label) =>
        Value.Encode(Models.ExportLabel, {
          kind: label.kind,
          key: label.key,
          display: label.display ?? null,
          createdAt: label.createdAt.toISOString(),
          lastSeenAt: label.lastSeenAt.toISOString(),
          dreamMentions: (label.dreamMentions ?? []).map((mention) => ({
            dreamEntryId: mention.dreamEntryId,
            mention: mention.mention,
            span: mention.span,
            capturedAt: mention.capturedAt.toISOString(),
            removed: mention.removedAt !== null,
            removedAt: mention.removedAt?.toISOString() ?? null,
            staleAt: mention.staleAt?.toISOString() ?? null,
          })),
          mentions: label.mentions.map((mention) => ({
            moodEntryId: mention.moodEntryId,
            mention: mention.mention,
            span: mention.span,
            capturedAt: mention.capturedAt.toISOString(),
            removed: mention.removedAt !== null,
            removedAt: mention.removedAt ? mention.removedAt.toISOString() : null,
          })),
        }),
      ),
      threadChoices: threadChoices.map((choice) =>
        Value.Encode(Models.ExportThreadChoice, {
          moodEntryId: choice.moodEntryId,
          label: choice.label,
          chosenAt: choice.chosenAt ? choice.chosenAt.toISOString() : null,
          declinedAt: choice.declinedAt ? choice.declinedAt.toISOString() : null,
          droppedAt: choice.droppedAt ? choice.droppedAt.toISOString() : null,
          resumedAt: choice.resumedAt ? choice.resumedAt.toISOString() : null,
          resumedInEntryId: choice.resumedInEntryId ?? null,
          createdAt: choice.createdAt.toISOString(),
        }),
      ),
      entryReplies: entryReplies.map((reply) =>
        Value.Encode(Models.ExportEntryReply, {
          moodEntryId: reply.moodEntryId,
          turn: reply.turn,
          text: reply.text,
          answer: reply.answer ?? null,
          answerSource: reply.answerSource ?? null,
          safetyFlag: reply.safetyFlag,
          createdAt: reply.createdAt.toISOString(),
          answeredAt: reply.answeredAt ? reply.answeredAt.toISOString() : null,
        }),
      ),
    })
  }
}
