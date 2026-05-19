export const config = {
  dataSource: (import.meta.env.VITE_DATA_SOURCE ?? 'local') as 'local' | 'api',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  ruleVersionId: 'sentinel-rules-v1',
};
