import Botao from './botao';

type MenuItem = {
  aba: string;
  label: string;
  visible: boolean;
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
    },
    {
      aba: 'fornecimentos',
      label: '📦 Fornecimentos',
      visible: temAcesso('fornecimentos') || temAcesso('coordenador'),
    },
    {
      aba: 'anuncio-compras',
      label: '📣 Anúncio Compras',
      visible: temAcesso('compras'),
    },
    {
      aba: 'coordenador',
      label: '🧑💼 Coordenador',
      visible: temAcesso('coordenador'),
    },
    {
      aba: 'vendas',
      label: 'Vendas',
      visible: temAcesso('vendas'),
    },
    {
      aba: 'anuncio-vendas',
      label: '📣 Anúncio Vendas',
      visible: temAcesso('vendas'),
    },
    {
      aba: 'anuncio-marketing',
      label: '📣 Anúncio Marketing',
      visible: temAcesso('marketing'),
    },
    {
      aba: 'cliente',
      label: '🛍️ Loja',
      visible: temAcesso('cliente'),
    },
    {
      aba: 'admin',
      label: 'Admin',
      visible: temAcesso('admin'),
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
            tipo={aba === item.aba ? 'primario' : 'secundario'}
            onClick={() => onSelecionar(item.aba)}
            aria-current={aba === item.aba ? 'page' : undefined}
            style={{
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
        tipo="secundario"
        onClick={onSair}
        style={{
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