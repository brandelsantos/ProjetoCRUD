import type { FornecedorCompras } from './types';

export function formatarTelefone(valor: string) {
  const soNumeros = valor.replace(/\D/g, '').slice(0, 11);
  if (soNumeros.length <= 2) return soNumeros;
  if (soNumeros.length <= 6)
    return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2)}`;
  if (soNumeros.length <= 10)
    return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2, 6)}-${soNumeros.slice(6)}`;
  return `(${soNumeros.slice(0, 2)}) ${soNumeros.slice(2, 7)}-${soNumeros.slice(7)}`;
}

export function corSetor(setor?: string | null) {
  if (setor === 'compras') return '#8b5cf6';
  if (setor === 'marketing') return '#ec4899';
  if (setor === 'vendas') return '#22c55e';
  if (setor === 'coordenador') return '#f59e0b';
  return '#3b82f6';
}

export function corStatusSolicitacao(status: string) {
  return (
    ({ pendente: '#f59e0b', aprovada: '#22c55e' } as Record<string, string>)[
      status
    ] || '#ef4444'
  );
}

export function corMensagem(mensagem: string) {
  return mensagem.includes('sucesso') ? '#22c55e' : '#ef4444';
}

export function agruparFornecedoresPorEmpresa(
  fornecedores: FornecedorCompras[],
) {
  return fornecedores.reduce<Record<string, FornecedorCompras[]>>(
    (empresas, fornecedor) => {
      empresas[fornecedor.empresa] = empresas[fornecedor.empresa] ?? [];
      empresas[fornecedor.empresa].push(fornecedor);
      return empresas;
    },
    {},
  );
}

export function abaInicialLogin(tipo: string, possuiPessoa: boolean) {
  if (tipo === 'marketing') return 'perfil-marketing';
  if (tipo === 'compras') return 'perfil-compras';
  if (tipo === 'vendas') return 'perfil-vendas';
  if (tipo === 'coordenador') return 'coordenador';
  if (tipo === 'fornecimentos') return 'fornecimentos';
  return possuiPessoa ? 'perfil' : tipo;
}

export function exibirCabecalho(aba: string) {
  const abasSemCabecalho = [
    'anuncio',
    'anuncio-marketing',
    'anuncio-compras',
    'anuncio-vendas',
    'perfil',
    'perfil-compras',
    'perfil-marketing',
    'perfil-vendas',
    'coordenador',
  ];
  return !abasSemCabecalho.includes(aba);
}

export function espacamentoTopoAba(aba: string) {
  const abasComEspacamento = [
    'anuncio',
    'perfil',
    'perfil-compras',
    'perfil-vendas',
    'perfil-marketing',
  ];
  return abasComEspacamento.includes(aba) ? 16 : 0;
}

export function validar(
  nome: string,
  email: string,
  telefone: string,
  idade: string,
  usuario: string,
  senha: string,
) {
  if (!nome.trim()) return 'Nome é obrigatório';
  if (!/^[A-Za-zÀ-ÿ\s]+$/.test(nome.trim()))
    return 'Nome não pode ter caracteres especiais, só letras e espaço';
  if (!/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
    return 'Email inválido, tem que ser tipo nome@email.com';
  if (telefone) {
    const soNumeros = telefone.replace(/\D/g, '');
    if (soNumeros.length < 10 || soNumeros.length > 11)
      return 'Telefone tem que ter 10 ou 11 dígitos';
  }
  if (idade !== '') {
    const n = Number(idade);
    if (Number.isNaN(n) || n < 0 || n > 120)
      return 'Idade tem que ser entre 0 and 120';
  }
  if (!usuario.trim())
    return 'Usuário é obrigatório pra pessoa conseguir logar';
  if (usuario.trim().length < 3)
    return 'Usuário tem que ter no mínimo 3 letras';
  if (!/^[A-Za-z0-9._-]+$/.test(usuario.trim()))
    return 'Usuário só pode ter letras, números, ponto, underline e traço';
  if (!senha) return 'Senha é obrigatória pra pessoa conseguir logar';
  if (senha.length < 4) return 'Senha tem que ter no mínimo 4 caracteres';
  return null;
}
