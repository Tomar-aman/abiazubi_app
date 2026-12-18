import type {
  CompanyFormValues,
  JobFormValues,
  LegalSlug,
  StoredFile,
} from '../api/types';

export type UserTabParamList = {
  Start: undefined;
  Companies: { cityId?: string } | undefined;
  Jobs: undefined;
  Favourites: undefined;
  More: undefined;
};

export type EmployerTabParamList = {
  Dashboard: undefined;
  EmployerCompanyTab: undefined;
  EmployerJobsTab: undefined;
  EmployerMoreTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  UserTabs: { screen?: keyof UserTabParamList } | undefined;
  CompanyDetail: { companyId: string };
  JobDetail: { jobId: string };
  EmployerLogin: undefined;
  EmployerTabs: { screen?: keyof EmployerTabParamList } | undefined;
  EditCompany: undefined;
  CompanyPreview: {
    companyId: string;
    form: CompanyFormValues;
    companyCities: string;
  };
  ManageJobs: undefined;
  EditJob: { jobId: string };
  JobPreview: {
    jobId: string;
    form: JobFormValues;
    companyName: string;
    companyLogo: StoredFile | null;
    companyEmail: string;
    companyPhone: string;
    companyWebsite: string;
    companyAddress: { street: string; zip: string; city: string };
    companyCities: string;
  };
  MyProfile: undefined;
  Contact: undefined;
  Pricing: undefined;
  Legal: { slug: LegalSlug };
};
