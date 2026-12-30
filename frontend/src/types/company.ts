export interface CompanyResponse {
  company: string;
  note: string | null;
  is_fictional: boolean;
  incorporation_date: string | null;
  original_filing_count: number;
  duplicate_filing_count: number;
  revised_filing_count: number;
  financial_year_count: number;
  missing_financial_years: string[];
}
