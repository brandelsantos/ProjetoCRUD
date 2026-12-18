type MenuItem = {
  aba: string;
  label: string;
  visible: boolean;
  cor: string;
  ativa: string;
};

type MenuAbasProps = Readonly<{
  aba: string;
  temPessoaLogada: boolean;
  temAcesso: (setor: string) => boolean;
  paddingTop: number;
  onSelecionar: (aba: string) => void;
  onSair: () => void;
}>;

export default function MenuAbas({
  aba,
  temPessoaLogada,
  temAcesso,
  paddingTop,
  onSelecionar,
  onSair,
}: MenuAbasProps) {
  const abas: MenuItem[] = [
    {
      aba: 'perfil',
      label: '👤 Meu Perfil',
      visible:
        temPessoaLogada &&
        !temAcesso('cliente') &&
        !temAcesso('marketing') &&
        !temAcesso('compras') &&
        !temAcesso('vendas'),
      cor: '#14b8a6',
      ativa: '#0f766e',
    },
    {
      aba: 'perfil-compras',
      label: 'Perfil Compras',
      visible: temAcesso('compras'),
      cor: '#8b5cf6',
      ativa: '#6d28d9',
    },
    {
      aba: 'compras',
      label: 'Compras',
      visible: temAcesso('compras'),
      cor: '#8b5cf6',
      ativa: '#6d28d9',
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
      aba: 'perfil-vendas',
      label: 'Perfil Vendas',
      visible: temAcesso('vendas'),
      cor: '#22c55e',
      ativa: '#15803d',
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
      aba: 'perfil-marketing',
      label: 'Perfil Marketing',
      visible: temAcesso('marketing'),
      cor: '#ec4899',
      ativa: '#be185d',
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
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
        marginBottom: 16,
        paddingTop,
      }}
    >
      {abas
        .filter((item) => item.visible)
        .map((item) => (
          <button
            key={item.aba}
            onClick={() => onSelecionar(item.aba)}
            style={{
              flexShrink: 0,
              whiteSpace: 'nowrap',
              background: aba === item.aba ? item.ativa : item.cor,
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            {item.label}
          </button>
        ))}
      <button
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
      </button>
    </div>
  );
}