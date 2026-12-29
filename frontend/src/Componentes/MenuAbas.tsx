import Botao from './botao';

type MenuItem = {
  aba: string;
  label: string;
  visible: boolean;
  cor: string;
  ativa: string;
};

type MenuAbasProps = Readonly<{
  aba: string;
  temAcesso: (setor: string) => boolean;
  onSelecionar: (aba: string) => void;
  onSair: () => void;
}>;

export default function MenuAbas({
  aba,
  temAcesso,
  onSelecionar,
  onSair,
}: MenuAbasProps) {
  const abas: MenuItem[] = [
    {
      aba: 'compras',
      label: 'Compras',
      visible: temAcesso('compras'),
      cor: '#8b5cf6',
      ativa: '#6d28d9',
    },
    {
      aba: 'fornecimentos',
      label: '📦 Fornecimentos',
      visible: temAcesso('fornecimentos') || temAcesso('coordenador'),
      cor: '#f97316',
      ativa: '#c2410c',
    },
    {
      aba: 'anuncio-compras',
      label: '📣 Anúncio Compras',
      visible: temAcesso('compras'),
      cor: '#8b5cf6',
      ativa: '#6d28d9',
    },
    {
      aba: 'coordenador',
      label: '🧑💼 Coordenador',
      visible: temAcesso('coordenador'),
      cor: '#f59e0b',
      ativa: '#92400e',
    },
    {
      aba: 'vendas',
      label: 'Vendas',
      visible: temAcesso('vendas'),
      cor: '#22c55e',
      ativa: '#15803d',
    },
    {
      aba: 'anuncio-vendas',
      label: '📣 Anúncio Vendas',
      visible: temAcesso('vendas'),
      cor: '#22c55e',
      ativa: '#15803d',
    },
    {
      aba: 'anuncio-marketing',
      label: '📣 Anúncio Marketing',
      visible: temAcesso('marketing'),
      cor: '#ec4899',
      ativa: '#be185d',
    },
    {
      aba: 'cliente',
      label: '🛍️ Loja',
      visible: temAcesso('cliente'),
      cor: '#0ea5e9',
      ativa: '#0369a1',
    },
    {
      aba: 'admin',
      label: 'Admin',
      visible: temAcesso('admin'),
      cor: '#3b82f6',
      ativa: '#1d4ed8',
    },
  ];

  return (
    <nav className="menu-abas" aria-label="Navegação por setor">
      {abas
        .filter((item) => item.visible)
        .map((item) => (
          <Botao
            key={item.aba}
            type="button"
            onClick={() => onSelecionar(item.aba)}
            aria-current={aba === item.aba ? 'page' : undefined}
            style={{
              background: aba === item.aba ? item.ativa : item.cor,
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            {item.label}
          </Botao>
        ))}
      <Botao
        type="button"
        onClick={onSair}
        style={{
          background: '#6b7280',
          color: '#fff',
          border: 'none',
          padding: '8px 14px',
          borderRadius: 8,
          cursor: 'pointer',
        }}
      >
        Sair
      </Botao>
    </nav>
  );
}