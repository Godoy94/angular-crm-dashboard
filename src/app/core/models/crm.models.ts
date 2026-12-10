export type ContactStatus = 'lead' | 'cliente' | 'inativo';
export type ContactSource = 'Site' | 'Indicação' | 'LinkedIn' | 'Evento' | 'Anúncio';
export type CompanySize = '1-10' | '11-50' | '51-200' | '201-1000' | '1000+';
export type DealStage = 'prospeccao' | 'qualificacao' | 'proposta' | 'negociacao' | 'ganho' | 'perdido';
export type ActivityType = 'ligacao' | 'email' | 'reuniao' | 'nota' | 'tarefa';

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: CompanySize;
  city: string;
  state: string;
  website: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  companyId: string | null;
  status: ContactStatus;
  source: ContactSource;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  companyId: string | null;
  contactId: string | null;
  expectedCloseDate: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  contactId: string;
  type: ActivityType;
  title: string;
  notes: string;
  date: string;
}

export interface CrmState {
  companies: Company[];
  contacts: Contact[];
  deals: Deal[];
  activities: Activity[];
}

export type NewCompany = Omit<Company, 'id' | 'createdAt'>;
export type NewContact = Omit<Contact, 'id' | 'createdAt'>;
export type NewDeal = Omit<Deal, 'id' | 'createdAt'>;
export type NewActivity = Omit<Activity, 'id'>;
