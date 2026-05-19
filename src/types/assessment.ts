export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH';
export type AssessmentStatus = 'DRAFT' | 'SUBMITTED';
export type ClientType = 'INDIVIDUAL' | 'ENTITY';
export type KycStatus = 'APPROVED' | 'PENDING' | 'REJECTED' | 'ENHANCED_DUE_DILIGENCE';
export type Branch = 'Mayfair' | 'Edinburgh' | 'Manchester' | 'Canary Wharf';

export const SOURCE_OF_FUNDS = [
  'Employment',
  'Business Income',
  'Investment Returns',
  'Inheritance',
  'Property Sale',
  'Pension',
  'Gift',
  'Other',
] as const;

export type SourceOfFunds = (typeof SOURCE_OF_FUNDS)[number];

export const BRANCHES: Branch[] = ['Mayfair', 'Edinburgh', 'Manchester', 'Canary Wharf'];

export type IssueType =
  | 'MISSING_FIELD'
  | 'CLASSIFICATION_MISMATCH'
  | 'HIGH_APPROVED'
  | 'MISSING_DOCUMENTATION'
  | 'INCOMPLETE_DRAFT';

export interface ValidationIssue {
  type: IssueType;
  field?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface RuleTrigger {
  ruleId: string;
  tier: RiskTier;
  description: string;
  field: string;
  condition: string;
}

export interface RiskEvaluation {
  tier: RiskTier;
  triggers: RuleTrigger[];
  ruleVersionId: string;
}

export interface OnboardingAssessment {
  id: string;
  client_id: string;
  status: AssessmentStatus;
  version: number;
  branch: string;
  onboarding_date: string;
  client_name: string;
  client_type: ClientType;
  country_of_tax_residence: string;
  annual_income: number;
  source_of_funds: SourceOfFunds;
  pep_status: boolean;
  sanctions_screening_match: boolean;
  adverse_media_flag: boolean;
  risk_classification: RiskTier;
  kyc_status: KycStatus;
  id_verification_date: string | null;
  relationship_manager: string;
  documentation_complete: boolean;
  source: 'csv' | 'local';
  editable?: boolean;
  legacy_import?: boolean;
  created_at: string;
  updated_at: string;
  submitted_at?: string;
  created_by: string;
  submitted_by?: string;
  computed_risk?: RiskTier;
  classification_mismatch?: boolean;
  validation_issues?: ValidationIssue[];
}

export interface AssessmentInput {
  client_name?: string;
  client_type?: ClientType;
  country_of_tax_residence?: string;
  annual_income?: number;
  source_of_funds?: SourceOfFunds;
  pep_status?: unknown;
  sanctions_screening_match?: unknown;
  adverse_media_flag?: unknown;
  onboarding_date?: string;
  id_verification_date?: string | null;
  kyc_status?: KycStatus;
  documentation_complete?: unknown;
}

export interface ListFilters {
  branch?: string;
  risk?: RiskTier | 'ALL';
  status?: AssessmentStatus | 'ALL';
  issuesOnly?: boolean;
  search?: string;
}
