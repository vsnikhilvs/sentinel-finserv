import { config } from '../config/env';
import type { AssessmentRepository } from '../ports/AssessmentRepository';
import type { AuditRepository } from '../ports/AuditRepository';
import type { SessionProvider } from '../ports/SessionProvider';
import { createHttpAssessmentRepository } from './http/httpAssessmentRepository';
import { createHttpAuditRepository } from './http/httpAuditRepository';
import { createLocalAssessmentRepository } from './local/localAssessmentRepository';
import { createLocalAuditRepository } from './local/localAuditRepository';
import { createLocalSessionProvider } from './local/localSessionProvider';

export interface Repositories {
  assessments: AssessmentRepository;
  audit: AuditRepository;
  session: SessionProvider;
}

export function createRepositories(): Repositories {
  if (config.dataSource === 'api') {
    return {
      session: createLocalSessionProvider(),
      audit: createHttpAuditRepository(config.apiBaseUrl),
      assessments: createHttpAssessmentRepository(config.apiBaseUrl),
    };
  }
  const session = createLocalSessionProvider();
  const audit = createLocalAuditRepository();
  const assessments = createLocalAssessmentRepository(session, audit);
  return { assessments, audit, session };
}
