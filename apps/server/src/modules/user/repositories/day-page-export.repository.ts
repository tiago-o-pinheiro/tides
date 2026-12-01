import { prisma } from '../../../services/db/prisma'

export class DayPageExportRepository {
  loadLabels = async (userId: string) =>
    prisma.userLabel.findMany({
      where: { userId },
      orderBy: [{ kind: 'asc' }, { key: 'asc' }],
      include: {
        mentions: { orderBy: [{ capturedAt: 'desc' }, { id: 'asc' }] },
        dreamMentions: { orderBy: [{ capturedAt: 'desc' }, { id: 'asc' }] },
      },
    })

  loadThreadChoices = async (userId: string) =>
    prisma.threadChoice.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    })

  loadEntryReplies = async (userId: string) =>
    prisma.entryReply.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    })
}
