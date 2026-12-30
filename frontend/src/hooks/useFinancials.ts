import { useCompanyData } from "./useCompanyData";

export function useFinancials() {
  const { financials } = useCompanyData();
  return financials;
}
