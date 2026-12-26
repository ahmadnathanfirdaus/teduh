export interface Company {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  founded: number;
  about: string[];
  principles: { title: string; body: string }[];
  timeline: { year: string; title: string; body: string }[];
}
export interface CompanyRepository {
  profile(locale: string, signal?: AbortSignal): Promise<Company>;
}
