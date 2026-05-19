import type { AssessmentInput, ListFilters, OnboardingAssessment, RiskEvaluation } from '../types/assessment';
import type { ListAssessmentsResult, SaveAssessmentResult } from '../types/api';

export interface AssessmentRepository {
  list(filters?: ListFilters): Promise<ListAssessmentsResult>;
  getById(id: string): Promise<OnboardingAssessment | null>;
  createDraft(input: AssessmentInput): Promise<SaveAssessmentResult>;
  update(id: string, patch: AssessmentInput, expectedVersion: number): Promise<SaveAssessmentResult>;
  submit(id: string, expectedVersion: number): Promise<SaveAssessmentResult>;
  evaluate(input: AssessmentInput): Promise<RiskEvaluation>;
  initialize(): Promise<void>;
}
