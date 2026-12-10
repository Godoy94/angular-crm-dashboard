import { ActivityType, CompanySize, ContactSource, ContactStatus, DealStage } from './crm.models';

export const STAGES: { id: DealStage; label: string; color: string }[] = [
  { id: 'prospeccao', label: 'Prospecção', color: '#6366f1' },
  { id: 'qualificacao', label: 'Qualificação', color: '#0ea5e9' },
  { id: 'proposta', label: 'Proposta', color: '#f59e0b' },
  { id: 'negociacao', label: 'Negociação', color: '#8b5cf6' },
  { id: 'ganho', label: 'Ganho', color: '#16a34a' },
  { id: 'perdido', label: 'Perdido', color: '#dc2626' },
];

export const STAGE_LABELS = Object.fromEntries(STAGES.map((s) => [s.id, s.label])) as Record<DealStage, string>;

export const OPEN_STAGES: DealStage[] = ['prospeccao', 'qualificacao', 'proposta', 'negociacao'];

export const CONTACT_STATUSES: { id: ContactStatus; label: string }[] = [
  { id: 'lead', label: 'Lead' },
  { id: 'cliente', label: 'Cliente' },
  { id: 'inativo', label: 'Inativo' },
];

export const CONTACT_SOURCES: ContactSource[] = ['Site', 'Indicação', 'LinkedIn', 'Evento', 'Anúncio'];

export const COMPANY_SIZES: CompanySize[] = ['1-10', '11-50', '51-200', '201-1000', '1000+'];

export const INDUSTRIES = [
  'Tecnologia',
  'Varejo',
  'Saúde',
  'Educação',
  'Finanças',
  'Indústria',
  'Logística',
  'Serviços',
];

export const BRAZILIAN_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const ACTIVITY_TYPES: { id: ActivityType; label: string; icon: string }[] = [
  { id: 'ligacao', label: 'Ligação', icon: '📞' },
  { id: 'email', label: 'E-mail', icon: '✉️' },
  { id: 'reuniao', label: 'Reunião', icon: '🤝' },
  { id: 'nota', label: 'Nota', icon: '📝' },
  { id: 'tarefa', label: 'Tarefa', icon: '✅' },
];

export const STATUS_LABELS = Object.fromEntries(CONTACT_STATUSES.map((s) => [s.id, s.label])) as Record<
  ContactStatus,
  string
>;
