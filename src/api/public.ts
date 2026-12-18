import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ApiError, publicGet, publicPost } from './client';
import type {
  City,
  Company,
  CompanyDetail,
  ContactPage,
  ContactQueryInput,
  Job,
  JobType,
  LegalPage,
  LegalSlug,
  Page,
  PricingResponse,
} from './types';

export const PAGE_LIMIT = 20;

export function fetchCities() {
  return publicGet<{ items: City[] }>('/cities');
}

export function fetchJobTypes() {
  return publicGet<{ items: JobType[] }>('/job-types');
}

export interface CompaniesQuery {
  city?: string;
  search?: string;
  letter?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export function fetchCompanies(params: CompaniesQuery) {
  return publicGet<Page<Company>>('/companies', {
    city: params.city,
    search: params.search,
    letter: params.letter,
    sortBy: 'name',
    sortDir: params.sortDir ?? 'asc',
    page: params.page ?? 1,
    limit: params.limit ?? PAGE_LIMIT,
  });
}

export function fetchCompanyDetail(id: string) {
  return publicGet<CompanyDetail>(`/companies/${id}`);
}

export interface JobsQuery {
  city?: string;
  jobType?: string;
  company?: string;
  search?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export function fetchJobs(params: JobsQuery) {
  return publicGet<Page<Job>>('/jobs', {
    city: params.city,
    jobType: params.jobType,
    company: params.company,
    search: params.search,
    sortBy: 'createdAt',
    sortDir: params.sortDir ?? 'desc',
    page: params.page ?? 1,
    limit: params.limit ?? PAGE_LIMIT,
  });
}

export function fetchJobDetail(id: string) {
  return publicGet<Job>(`/jobs/${id}`);
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status === 404) {
    return false;
  }
  return failureCount < 2;
}

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: fetchCities,
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  });
}

export function useJobTypes() {
  return useQuery({
    queryKey: ['jobTypes'],
    queryFn: fetchJobTypes,
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  });
}

export function useCompaniesInfinite(params: {
  cityId: string;
  search: string;
  letter: string;
  sortDir: 'asc' | 'desc';
}) {
  return useInfiniteQuery({
    queryKey: [
      'companies',
      params.cityId,
      params.search,
      params.letter,
      params.sortDir,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchCompanies({
        city: params.cityId || undefined,
        search: params.search || undefined,
        letter: params.letter || undefined,
        sortDir: params.sortDir,
        page: pageParam,
        limit: PAGE_LIMIT,
      }),
    getNextPageParam: lastPage =>
      lastPage.page * lastPage.limit < lastPage.total
        ? lastPage.page + 1
        : undefined,
    retry: shouldRetry,
  });
}

export function useCompanyDetail(id: string) {
  return useQuery({
    queryKey: ['company', id],
    queryFn: () => fetchCompanyDetail(id),
    enabled: Boolean(id),
    retry: shouldRetry,
  });
}

export function useJobsInfinite(params: {
  cityId: string;
  jobTypeId: string;
  search: string;
  sortDir: 'asc' | 'desc';
}) {
  return useInfiniteQuery({
    queryKey: [
      'jobs',
      params.cityId,
      params.jobTypeId,
      params.search,
      params.sortDir,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchJobs({
        city: params.cityId || undefined,
        jobType: params.jobTypeId || undefined,
        search: params.search || undefined,
        sortDir: params.sortDir,
        page: pageParam,
        limit: PAGE_LIMIT,
      }),
    getNextPageParam: lastPage =>
      lastPage.page * lastPage.limit < lastPage.total
        ? lastPage.page + 1
        : undefined,
    retry: shouldRetry,
  });
}

export function useJobDetail(id: string) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => fetchJobDetail(id),
    enabled: Boolean(id),
    retry: shouldRetry,
  });
}

export function fetchContactPage() {
  return publicGet<ContactPage>('/contact-page');
}

export function submitContact(input: ContactQueryInput) {
  return publicPost<{ message: string }>('/contact', input);
}

export function useContactPage() {
  return useQuery({
    queryKey: ['contactPage'],
    queryFn: fetchContactPage,
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  });
}

export function usePricing() {
  return useQuery({
    queryKey: ['pricing'],
    queryFn: () => publicGet<PricingResponse>('/pricing'),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  });
}

export function useLegalPage(slug: LegalSlug) {
  return useQuery({
    queryKey: ['legal', slug],
    queryFn: () => publicGet<LegalPage>(`/legal/${slug}`),
    staleTime: 5 * 60 * 1000,
    retry: shouldRetry,
  });
}
