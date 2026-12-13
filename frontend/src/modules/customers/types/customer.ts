export interface Customer {
  id: number;
  organization_id: number;
  name: string;
  code: string;
  company_name: string;
  phone: string | null;
  email: string | null;
  notes: string;
  is_active: boolean;
  user_id: number | null;
  portal_username: string | null;
  portal_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerListResponse {
  results: Customer[];
}

export interface CustomerPortalResponse {
  customer: Customer;
  user_created: boolean;
}