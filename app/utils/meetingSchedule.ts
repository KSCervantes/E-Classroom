import type { ScheduledMeeting } from '~/types'

export const SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES = 30
export const SCHEDULED_MEETING_LATE_JOIN_GRACE_MINUTES = 60

const getScheduledMeetingStartMillis = (
  meeting: Pick<ScheduledMeeting, 'scheduledAt'>
) => {
  if (typeof meeting.scheduledAt?.toMillis === 'function') {
    return meeting.scheduledAt.toMillis()
  }

  return 0
}

export const getScheduledMeetingRoomName = (
  classId: string,
  meetingId: string
) => `eduroom-${classId}-scheduled-${meetingId}`

export const canJoinScheduledMeeting = (
  meeting: Pick<ScheduledMeeting, 'scheduledAt' | 'duration'>,
  now = new Date()
) => {
  const scheduledAtMillis = getScheduledMeetingStartMillis(meeting)
  if (!scheduledAtMillis) return false

  const joinWindowStartsAt =
    scheduledAtMillis - SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES * 60 * 1000
  const joinWindowEndsAt =
    scheduledAtMillis +
    Math.max(meeting.duration, 15) * 60 * 1000 +
    SCHEDULED_MEETING_LATE_JOIN_GRACE_MINUTES * 60 * 1000

  const nowMillis = now.getTime()

  return nowMillis >= joinWindowStartsAt && nowMillis <= joinWindowEndsAt
}
