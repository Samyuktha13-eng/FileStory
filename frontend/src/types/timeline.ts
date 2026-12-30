export interface TimelineEvent {
  filed_date: string;
  filing_id: string;
  form: string;
  financial_year: string | null;
  title: string;
  description: string;
  original_record: Record<string, unknown>;
}

export interface TimelineResponse {
  company: string;
  events: TimelineEvent[];
}
