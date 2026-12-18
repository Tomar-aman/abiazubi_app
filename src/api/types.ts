export interface StoredFile {
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

export interface City {
  _id: string;
  name: string;
  zip: string;
}

export interface JobType {
  _id: string;
  name: string;
}

export interface Address {
  street: string;
  zip: string;
  city: string;
}

export interface Company {
  _id: string;
  name: string;
  logo: StoredFile | null;
  cities: City[];
  status: 'active' | 'inactive';
  email: string;
  phone: string;
  mobile: string;
  website: string;
  address: Address;
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
  videos: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CompanyJobSummary {
  _id: string;
  title: string;
  jobTypes: JobType[];
  createdAt: string;
  phone?: string;
  applicationEmail?: string;
}

export interface CompanyDetail extends Company {
  jobs: CompanyJobSummary[];
}

export interface JobCompany {
  _id: string;
  name: string;
  logo: StoredFile | null;
  cities: City[];
  email: string;
  phone: string;
  address: Address;
  mobile?: string;
  website?: string;
}

export interface Job {
  _id: string;
  company: JobCompany;
  title: string;
  jobTypes: JobType[];
  status: 'active' | 'inactive';
  applicationEmail: string;
  phone: string;
  website: string;
  description?: string;
  images: StoredFile[];
  documents: StoredFile[];
  createdAt: string;
  updatedAt: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ValidationDetail {
  path: string;
  message: string;
}

export interface ApiErrorBody {
  message?: string;
  details?: ValidationDetail[];
}

export interface AuthCompanyRef {
  _id: string;
  name: string;
  logo: StoredFile | null;
  status: 'active' | 'inactive';
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  company: AuthCompanyRef | null;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface ChangePasswordResponse {
  token: string;
  message: string;
}

export interface EmployerCompany extends Company {
  industry?: { _id: string; name: string } | null;
}

export interface EmployerJobCompanyRef {
  _id: string;
  name: string;
  logo: StoredFile | null;
  status: 'active' | 'inactive';
}

export interface EmployerJob {
  _id: string;
  company: EmployerJobCompanyRef;
  title: string;
  jobTypes: JobType[];
  status: 'active' | 'inactive';
  applicationEmail: string;
  phone: string;
  website: string;
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UploadResponse {
  files: StoredFile[];
}

export interface FavouriteSnapshot {
  type: 'job' | 'company';
  id: string;
  title: string;
  subtitle: string;
  cities: string[];
  logoUrl: string | null;
  phone: string;
  email: string;
  jobType: string;
  savedAt: number;
}

export interface CompanyFormValues {
  name: string;
  logo: StoredFile | null;
  status: 'active' | 'inactive';
  email: string;
  phone: string;
  mobile: string;
  website: string;
  address: Address;
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
  videos: string[];
}

export interface JobFormValues {
  title: string;
  jobTypes: JobType[];
  status: 'active' | 'inactive';
  applicationEmail: string;
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
}

/** Texts of the contact page, managed in the admin panel. */
export interface ContactPage {
  heading: string;
  description: string; // HTML
  boxTitle: string;
  phone: string;
  timing: string;
  email: string;
  formText: string; // HTML, shown next to the consent checkbox
}

export interface ContactQueryInput {
  company: string;
  email: string;
  phone: string;
  description: string;
  consent: true;
}

export interface PricingPlan {
  _id: string;
  name: string;
  description: string;
  price: number;
  period: string; // "Monat"
  features: string[];
  buttonText: string;
  buttonUrl: string; // empty: open the contact screen
  highlighted: boolean;
  order: number;
}

export interface PricingResponse {
  heading: string;
  description: string; // HTML
  plans: PricingPlan[];
}

export type LegalSlug = 'privacy' | 'imprint';

export interface LegalPage {
  title: string;
  content: string; // HTML
  updatedAt?: string;
}
