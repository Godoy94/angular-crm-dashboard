import { Activity, ActivityType, Company, Contact, ContactSource, CrmState, Deal } from '../models/crm.models';

const companies: Company[] = [
  { id: 'e1', name: 'Nimbus Tecnologia', industry: 'Tecnologia', size: '51-200', city: 'São Paulo', state: 'SP', website: 'https://nimbus.example.com', createdAt: '2026-01-12' },
  { id: 'e2', name: 'Mercado Bom Preço', industry: 'Varejo', size: '1000+', city: 'Belém', state: 'PA', website: 'https://bompreco.example.com', createdAt: '2026-01-25' },
  { id: 'e3', name: 'Clínica Vida Plena', industry: 'Saúde', size: '11-50', city: 'Curitiba', state: 'PR', website: 'https://vidaplena.example.com', createdAt: '2026-02-03' },
  { id: 'e4', name: 'Colégio Horizonte', industry: 'Educação', size: '51-200', city: 'Belo Horizonte', state: 'MG', website: 'https://horizonte.example.com', createdAt: '2026-02-18' },
  { id: 'e5', name: 'Finanza Capital', industry: 'Finanças', size: '201-1000', city: 'São Paulo', state: 'SP', website: 'https://finanza.example.com', createdAt: '2026-03-02' },
  { id: 'e6', name: 'Metalúrgica Aço Forte', industry: 'Indústria', size: '201-1000', city: 'Joinville', state: 'SC', website: 'https://acoforte.example.com', createdAt: '2026-03-21' },
  { id: 'e7', name: 'Rota Certa Logística', industry: 'Logística', size: '51-200', city: 'Cotia', state: 'SP', website: 'https://rotacerta.example.com', createdAt: '2026-04-09' },
  { id: 'e8', name: 'Studio Bonfim', industry: 'Serviços', size: '1-10', city: 'Salvador', state: 'BA', website: 'https://bonfim.example.com', createdAt: '2026-05-14' },
  { id: 'e9', name: 'Pixel Games', industry: 'Tecnologia', size: '11-50', city: 'Recife', state: 'PE', website: 'https://pixelgames.example.com', createdAt: '2026-06-01' },
  { id: 'e10', name: 'Supermais Atacarejo', industry: 'Varejo', size: '1000+', city: 'Manaus', state: 'AM', website: 'https://supermais.example.com', createdAt: '2026-06-23' },
];

const people: [string, string, string, string | null, Contact['status'], ContactSource][] = [
  ['Ana Beatriz Lima', 'ana.lima@nimbus.example.com', 'Diretora de Tecnologia', 'e1', 'cliente', 'Indicação'],
  ['Carlos Eduardo Souza', 'carlos.souza@nimbus.example.com', 'Gerente de Compras', 'e1', 'lead', 'LinkedIn'],
  ['Fernanda Alves', 'fernanda@bompreco.example.com', 'Gerente Comercial', 'e2', 'cliente', 'Evento'],
  ['Ricardo Nogueira', 'ricardo@bompreco.example.com', 'Analista de Marketing', 'e2', 'lead', 'Site'],
  ['Juliana Prado', 'juliana@vidaplena.example.com', 'Diretora Clínica', 'e3', 'lead', 'Anúncio'],
  ['Marcos Vinícius Rocha', 'marcos@vidaplena.example.com', 'Administrador', 'e3', 'cliente', 'Indicação'],
  ['Patrícia Mendes', 'patricia@horizonte.example.com', 'Coordenadora Pedagógica', 'e4', 'lead', 'Site'],
  ['Eduardo Campos', 'eduardo@horizonte.example.com', 'Diretor', 'e4', 'inativo', 'Evento'],
  ['Luciana Ferraz', 'luciana@finanza.example.com', 'Head de Produtos', 'e5', 'cliente', 'LinkedIn'],
  ['Thiago Barbosa', 'thiago@finanza.example.com', 'Analista de Inovação', 'e5', 'lead', 'LinkedIn'],
  ['Renata Duarte', 'renata@acoforte.example.com', 'Gerente de TI', 'e6', 'lead', 'Evento'],
  ['Gustavo Pires', 'gustavo@acoforte.example.com', 'Supervisor de Operações', 'e6', 'inativo', 'Anúncio'],
  ['Camila Teixeira', 'camila@rotacerta.example.com', 'Diretora de Operações', 'e7', 'cliente', 'Indicação'],
  ['Bruno Henrique Dias', 'bruno@rotacerta.example.com', 'Coordenador de Frota', 'e7', 'lead', 'Site'],
  ['Larissa Monteiro', 'larissa@bonfim.example.com', 'Sócia-fundadora', 'e8', 'cliente', 'Indicação'],
  ['Felipe Araújo', 'felipe@pixelgames.example.com', 'CTO', 'e9', 'lead', 'LinkedIn'],
  ['Vanessa Correia', 'vanessa@pixelgames.example.com', 'Product Owner', 'e9', 'lead', 'Evento'],
  ['Rodrigo Santana', 'rodrigo@supermais.example.com', 'Diretor de Varejo', 'e10', 'cliente', 'Evento'],
  ['Aline Cardoso', 'aline@supermais.example.com', 'Gerente de E-commerce', 'e10', 'lead', 'Site'],
  ['Henrique Gomes', 'henrique.gomes@email.example.com', 'Consultor independente', null, 'lead', 'Anúncio'],
];

const contacts: Contact[] = people.map(([name, email, role, companyId, status, source], i) => ({
  id: `p${i + 1}`,
  name,
  email,
  phone: `(11) 9${String(8000 + i * 137).slice(-4)}-${String(1000 + i * 311).slice(-4)}`,
  role,
  companyId,
  status,
  source,
  createdAt: `2026-${String(1 + (i % 11)).padStart(2, '0')}-${String(3 + ((i * 7) % 24)).padStart(2, '0')}`,
}));

const deals: Deal[] = [
  { id: 'd1', title: 'Plataforma de e-commerce', value: 185000, stage: 'negociacao', companyId: 'e2', contactId: 'p3', expectedCloseDate: '2026-12-20', createdAt: '2026-09-02' },
  { id: 'd2', title: 'Integração com ERP', value: 92000, stage: 'proposta', companyId: 'e6', contactId: 'p11', expectedCloseDate: '2027-01-15', createdAt: '2026-10-11' },
  { id: 'd3', title: 'Aplicativo de agendamento', value: 64000, stage: 'qualificacao', companyId: 'e3', contactId: 'p5', expectedCloseDate: '2027-02-10', createdAt: '2026-11-03' },
  { id: 'd4', title: 'Portal do aluno', value: 48000, stage: 'prospeccao', companyId: 'e4', contactId: 'p7', expectedCloseDate: '2027-03-01', createdAt: '2026-11-19' },
  { id: 'd5', title: 'Painel de investimentos', value: 240000, stage: 'negociacao', companyId: 'e5', contactId: 'p9', expectedCloseDate: '2026-12-28', createdAt: '2026-08-14' },
  { id: 'd6', title: 'Rastreamento de entregas', value: 120000, stage: 'proposta', companyId: 'e7', contactId: 'p13', expectedCloseDate: '2027-01-30', createdAt: '2026-10-20' },
  { id: 'd7', title: 'Redesign do site institucional', value: 18000, stage: 'prospeccao', companyId: 'e8', contactId: 'p15', expectedCloseDate: '2027-01-10', createdAt: '2026-12-01' },
  { id: 'd8', title: 'Sistema de analytics de jogadores', value: 76000, stage: 'qualificacao', companyId: 'e9', contactId: 'p16', expectedCloseDate: '2027-02-20', createdAt: '2026-11-25' },
  { id: 'd9', title: 'App de fidelidade', value: 150000, stage: 'proposta', companyId: 'e10', contactId: 'p18', expectedCloseDate: '2027-01-25', createdAt: '2026-10-05' },
  { id: 'd10', title: 'Consultoria de arquitetura', value: 32000, stage: 'prospeccao', companyId: null, contactId: 'p20', expectedCloseDate: '2027-02-05', createdAt: '2026-12-04' },
  { id: 'd11', title: 'Migração para nuvem', value: 98000, stage: 'ganho', companyId: 'e1', contactId: 'p1', expectedCloseDate: '2026-07-18', createdAt: '2026-04-10' },
  { id: 'd12', title: 'Totem de autoatendimento', value: 135000, stage: 'ganho', companyId: 'e2', contactId: 'p3', expectedCloseDate: '2026-08-29', createdAt: '2026-05-02' },
  { id: 'd13', title: 'CRM sob medida', value: 72000, stage: 'ganho', companyId: 'e3', contactId: 'p6', expectedCloseDate: '2026-09-12', createdAt: '2026-06-15' },
  { id: 'd14', title: 'Módulo de crédito', value: 210000, stage: 'ganho', companyId: 'e5', contactId: 'p9', expectedCloseDate: '2026-10-08', createdAt: '2026-06-20' },
  { id: 'd15', title: 'Roteirização inteligente', value: 88000, stage: 'ganho', companyId: 'e7', contactId: 'p13', expectedCloseDate: '2026-11-14', createdAt: '2026-07-22' },
  { id: 'd16', title: 'Loja virtual', value: 41000, stage: 'ganho', companyId: 'e8', contactId: 'p15', expectedCloseDate: '2026-12-03', createdAt: '2026-09-30' },
  { id: 'd17', title: 'Sistema de chamados', value: 56000, stage: 'perdido', companyId: 'e6', contactId: 'p12', expectedCloseDate: '2026-09-25', createdAt: '2026-07-01' },
  { id: 'd18', title: 'Intranet corporativa', value: 39000, stage: 'perdido', companyId: 'e4', contactId: 'p8', expectedCloseDate: '2026-10-30', createdAt: '2026-08-08' },
  { id: 'd19', title: 'Dashboard de vendas', value: 67000, stage: 'ganho', companyId: 'e10', contactId: 'p18', expectedCloseDate: '2026-08-05', createdAt: '2026-05-20' },
  { id: 'd20', title: 'Chatbot de atendimento', value: 54000, stage: 'ganho', companyId: 'e1', contactId: 'p1', expectedCloseDate: '2026-12-07', createdAt: '2026-10-01' },
];

const TEMPLATES: Record<ActivityType, [string, string][]> = {
  ligacao: [
    ['Ligação de apresentação', 'Apresentamos a solução e levantamos as principais dores.'],
    ['Retorno sobre a proposta', 'Cliente pediu ajustes no escopo e no prazo.'],
  ],
  email: [
    ['Envio de material institucional', 'Enviado portfólio e cases do setor.'],
    ['Proposta comercial enviada', 'Proposta detalhada anexada, validade de 15 dias.'],
  ],
  reuniao: [
    ['Reunião de descoberta', 'Mapeamento de requisitos com a equipe técnica.'],
    ['Demonstração do produto', 'Demo com stakeholders, feedback positivo.'],
  ],
  nota: [['Anotação interna', 'Decisor prefere contato por e-mail no período da manhã.']],
  tarefa: [['Preparar contrato', 'Revisar cláusulas com o jurídico antes do envio.']],
};

const ORDER: ActivityType[] = ['ligacao', 'email', 'reuniao', 'nota', 'tarefa'];

function buildActivities(): Activity[] {
  const result: Activity[] = [];
  let n = 1;
  contacts.forEach((contact, i) => {
    const count = 2 + (i % 3);
    for (let k = 0; k < count; k++) {
      const type = ORDER[(i + k * 2) % ORDER.length];
      const options = TEMPLATES[type];
      const [title, notes] = options[(i + k) % options.length];
      const day = 1 + ((i * 5 + k * 9) % 27);
      const month = 8 + ((i + k) % 5);
      const hour = 9 + ((i + k * 3) % 8);
      result.push({
        id: `a${n++}`,
        contactId: contact.id,
        type,
        title,
        notes,
        date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00`,
      });
    }
  });
  return result;
}

/** Demo data used on the first visit and when the user restores the sample dataset. */
export function createSeedState(): CrmState {
  return structuredClone({ companies, contacts, deals, activities: buildActivities() });
}
