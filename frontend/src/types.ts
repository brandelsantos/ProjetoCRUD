export type Pessoa = {
  id: number;
  nome: string;
  email: string;
  telefone?: string | null;
  idade?: number | null;
  setor?: string | null;
  setores?: string[] | null;
  usuario?: string | null;
  senha?: string | null;
};

export type Lead = {
  id: number;
  nome: string;
  whatsapp: string;
  precisa: string;
  criado_em?: string;
};

export type Perfil = {
  id?: number;
  pessoa_id: number;
  foto: string;
  bio: string;
  cargo: string;
  instagram: string;
  whatsapp: string;
};

export type FornecedorCompras = {
  fornecedor_id: number;
  empresa: string;
  nome?: string;
  telefone: string;
  bairro: string;
  cidade: string;
  estado: string;
  produto_id: number;
  produto_nome: string;
  preco_atacado: number;
  quantidade_minima: number;
  valor_total: number;
  prazo_entrega_dias: number;
};

export type ResumoCompras = {
  faturamento_total: number;
  valor_investimento: number;
};

export type SolicitacaoCompra = {
  id: number;
  produto_id: number;
  produto_nome: string;
  fornecedor_id: number;
  empresa: string;
  preco_atacado: number;
  quantidade: number;
  valor_total: number;
  status: string;
  solicitado_por: string;
  criado_em?: string;
};
