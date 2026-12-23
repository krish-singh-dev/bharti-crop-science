import { AuditLog } from '../models/AuditLog.js';

export async function recordAuditLog({
  actorId,
  action,
  entityType,
  entityId,
  reason = '',
  before = null,
  after = null,
}) {
  return AuditLog.create({
    actorId,
    action,
    entityType,
    entityId,
    reason,
    before,
    after,
  });
}
