import { useCallback, useEffect, useState } from 'react';
import { useRepositories } from '../context/RepositoryContext';
import type { AssessmentInput, ListFilters, OnboardingAssessment } from '../types/assessment';
import type { SaveAssessmentResult } from '../types/api';
import { VersionConflictError } from '../types/api';

export function useAssessments(filters?: ListFilters) {
  const { assessments } = useRepositories();
  const [data, setData] = useState<OnboardingAssessment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await assessments.initialize();
      const result = await assessments.list(filters);
      setData(result.data);
      setTotal(result.meta.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assessments');
    } finally {
      setLoading(false);
    }
  }, [assessments, filters]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createDraft = useCallback(
    async (input: AssessmentInput) => {
      const result = await assessments.createDraft(input);
      await refresh();
      return result;
    },
    [assessments, refresh],
  );

  const update = useCallback(
    async (id: string, patch: AssessmentInput, expectedVersion: number) => {
      try {
        const result = await assessments.update(id, patch, expectedVersion);
        await refresh();
        return result;
      } catch (e) {
        if (e instanceof VersionConflictError) throw e;
        throw e;
      }
    },
    [assessments, refresh],
  );

  const submit = useCallback(
    async (id: string, expectedVersion: number) => {
      const result = await assessments.submit(id, expectedVersion);
      await refresh();
      return result;
    },
    [assessments, refresh],
  );

  const getById = useCallback(
    async (id: string) => assessments.getById(id),
    [assessments],
  );

  return {
    data,
    total,
    loading,
    error,
    refresh,
    createDraft,
    update,
    submit,
    getById,
  };
}

export type { SaveAssessmentResult };
