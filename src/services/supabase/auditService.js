import { isSupabaseConfigured, supabase } from './client'

export async function logActivity({ action, entity, entityId, meta = {} }) {
  if (!isSupabaseConfigured || !supabase) return
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    await supabase.from('activity_logs').insert({
      actor_id: user?.id || null,
      action,
      entity,
      entity_id: entityId ? String(entityId) : null,
      meta,
    })
  } catch {
    /* non-blocking */
  }
}

export async function logAudit({ action, tableName, recordId, beforeData, afterData }) {
  if (!isSupabaseConfigured || !supabase) return
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    await supabase.from('audit_logs').insert({
      actor_id: user?.id || null,
      action,
      table_name: tableName,
      record_id: recordId ? String(recordId) : null,
      before_data: beforeData || null,
      after_data: afterData || null,
    })
  } catch {
    /* non-blocking */
  }
}
