import { currentTrainingUser } from '../../server/training/authorization.js'
import { supabaseAdmin } from '../../server/supabase/admin.js'
import { isWatchTimeEnabled, parseWatchHeartbeat } from '../../server/legal/watchTime.js'

const COURSES = new Set(['layer-cake', 'flower-cupcake', 'wedding-cake', 'bag-cake'])

function bodyOf(req) {
  if (typeof req.body === 'object' && req.body) return req.body
  try { return JSON.parse(req.body || '{}') } catch { return {} }
}

async function recordLegacyMark(user, courseId, mark) {
  const identity = {
    user_id: String(user.id),
    email: user.email ? String(user.email).toLowerCase() : null,
    username: user.username || null,
    course_id: courseId,
  }
  const { error: insertError } = await supabaseAdmin
    .from('content_play_starts')
    .upsert(identity, { onConflict: 'user_id,course_id', ignoreDuplicates: true })
  if (insertError) return

  if (mark === 'second') {
    await supabaseAdmin
      .from('content_play_starts')
      .update({ one_second_at: new Date().toISOString() })
      .eq('user_id', identity.user_id)
      .eq('course_id', courseId)
      .is('one_second_at', null)
  }
}

async function recordWatchHeartbeat(user, heartbeat) {
  if (!isWatchTimeEnabled()) return
  const { error } = await supabaseAdmin.rpc('apply_watch_heartbeat', {
    p_user_id: String(user.id),
    p_email: user.email ? String(user.email).toLowerCase() : null,
    p_username: user.username || null,
    p_course_id: heartbeat.courseId,
    p_heartbeat_id: heartbeat.heartbeatId,
    p_delta_seconds: heartbeat.deltaSeconds,
  })
  if (error) console.error('[playback] watch heartbeat skipped', error.message)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' })
  const user = await currentTrainingUser(req)
  if (!user) return res.status(401).json({ error: 'Connexion requise.' })

  const body = bodyOf(req)
  const courseId = String(body.courseId || '')
  if (!COURSES.has(courseId) || !user.purchasedCourses?.includes(courseId)) {
    return res.status(403).json({ error: 'Formation non ouverte.' })
  }
  if (!supabaseAdmin) return res.status(204).end()

  try {
    if (body.kind === 'watch') {
      const heartbeat = parseWatchHeartbeat({ ...body, courseId })
      if (heartbeat) await recordWatchHeartbeat(user, heartbeat)
      return res.status(204).end()
    }

    const mark = body.mark === 'second' ? 'second' : 'play'
    await recordLegacyMark(user, courseId, mark)
  } catch (error) {
    console.error('[playback] record failed', error.message)
  }
  return res.status(204).end()
}
