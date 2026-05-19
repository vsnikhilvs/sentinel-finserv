import type { AssessmentRepository } from '../../ports/AssessmentRepository';

export function createHttpAssessmentRepository(_baseUrl: string): AssessmentRepository {
  const notImplemented = () => {
    throw new Error('HTTP API adapter not implemented. Set VITE_DATA_SOURCE=local.');
  };
  return {
    initialize: notImplemented,
    list: notImplemented,
    getById: notImplemented,
    createDraft: notImplemented,
    update: notImplemented,
    submit: notImplemented,
    evaluate: notImplemented,
  };
}
