import { Request } from 'express';
import { AuditLog } from '../models/AuditLog';
import { logger } from '../utils/logger';

interface AuditInput {
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
}

/**
 * Records a sensitive admin action. Never throws into the request path —
 * a failed audit write must not break the operation, but is logged loudly.
 */
export async function recordAudit(req: Request, input: AuditInput): Promise<void> {
  try {
    await AuditLog.create({
      adminId: req.admin?.id,
      actorLabel: req.admin?.username,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      details: input.details,
      ipAddress: req.clientIp,
      userAgent: req.headers['user-agent'],
    });
  } catch (err) {
    logger.error('Failed to write audit log', { action: input.action, err });
  }
}
