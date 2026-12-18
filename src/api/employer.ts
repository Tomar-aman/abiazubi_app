import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  ApiError,
  employerRequest,
  uploadMultipart,
  UploadFileInput,
} from './client';
import type {
  AuthUser,
  ChangePasswordResponse,
  EmployerCompany,
  EmployerJob,
  LoginResponse,
  Page,
  StoredFile,
  UploadResponse,
} from './types';

export const EMPLOYER_PAGE_LIMIT = 20;

export function loginEmployer(email: string, password: string) {
  return employerRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}

export function fetchMe() {
  return employerRequest<AuthUser>('/auth/me');
}

export function forgotPassword(email: string) {
  return employerRequest<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: { email },
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return employerRequest<ChangePasswordResponse>('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export function fetchMyCompany() {
  return employerRequest<EmployerCompany>('/companies/me');
}

export interface UpdateCompanyPayload {
  name?: string;
  logo?: StoredFile | null;
  status?: 'active' | 'inactive';
  email?: string;
  phone?: string;
  mobile?: string;
  website?: string;
  address?: { street: string; zip: string; city: string };
  description?: string;
  images?: StoredFile[];
  documents?: StoredFile[];
  videos?: string[];
}

export function updateMyCompany(
  companyId: string,
  payload: UpdateCompanyPayload,
) {
  return employerRequest<EmployerCompany>(`/companies/${companyId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function fetchEmployerJobs(params: {
  search?: string;
  jobType?: string;
  page?: number;
  limit?: number;
}) {
  return employerRequest<Page<EmployerJob>>('/jobs', {
    query: {
      search: params.search || undefined,
      jobType: params.jobType || undefined,
      sortBy: 'createdAt',
      sortDir: 'desc',
      page: params.page ?? 1,
      limit: params.limit ?? EMPLOYER_PAGE_LIMIT,
    },
  });
}

export function fetchEmployerJob(id: string) {
  return employerRequest<EmployerJob>(`/jobs/${id}`);
}

export interface SaveJobPayload {
  title: string;
  jobTypes: string[];
  status: 'active' | 'inactive';
  applicationEmail: string;
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
}

export function createEmployerJob(payload: SaveJobPayload) {
  return employerRequest<EmployerJob>('/jobs', {
    method: 'POST',
    body: payload,
  });
}

export function updateEmployerJob(
  id: string,
  payload: Partial<SaveJobPayload>,
) {
  return employerRequest<EmployerJob>(`/jobs/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteEmployerJob(id: string) {
  return employerRequest<{ message: string }>(`/jobs/${id}`, {
    method: 'DELETE',
  });
}

export function uploadMedia(
  kind: 'image' | 'document',
  files: UploadFileInput[],
) {
  return uploadMultipart<UploadResponse>(kind, files);
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403 || error.status === 404)
  ) {
    return false;
  }
  return failureCount < 1;
}

export function useMyCompany(enabled = true) {
  return useQuery({
    queryKey: ['employer', 'company'],
    queryFn: fetchMyCompany,
    enabled,
    retry: shouldRetry,
  });
}

export function useEmployerJobsInfinite(params: {
  search: string;
  jobTypeId: string;
}) {
  return useInfiniteQuery({
    queryKey: ['employer', 'jobs', params.search, params.jobTypeId],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchEmployerJobs({
        search: params.search,
        jobType: params.jobTypeId,
        page: pageParam,
        limit: EMPLOYER_PAGE_LIMIT,
      }),
    getNextPageParam: lastPage =>
      lastPage.page * lastPage.limit < lastPage.total
        ? lastPage.page + 1
        : undefined,
    retry: shouldRetry,
  });
}

export function useEmployerJob(id: string, enabled = true) {
  return useQuery({
    queryKey: ['employer', 'job', id],
    queryFn: () => fetchEmployerJob(id),
    enabled: enabled && Boolean(id) && id !== 'new',
    retry: shouldRetry,
  });
}
