import type {
  CodecTypes as PgTypes,
  ColumnTypesFromStorage,
  Contract as ContractType,
  ContractWithTypeMaps,
  ExecutionHashBase,
  FieldTypesFromDomain,
  NamespaceId,
  ParameterizedOutputTypesForTypeParams as PgParameterizedOutputTypes,
  ProfileHashBase,
  QueryOperationTypes as PgTargetQueryOps,
  RelationKeys,
  StorageHashBase,
  TypeMaps as TypeMapsType,
} from "@prisma/orm-postgres/contract-types";

export type StorageHash =
  StorageHashBase<"de9c2c940b5cfe7a9402ada829029e6d589417b9b3ea46627b262f10cb207c3a">;
export type ExecutionHash = ExecutionHashBase<string>;
export type ProfileHash =
  ProfileHashBase<"acce1918cc027c4643d54a338c3244818bcb05a68c5bf3bee655dc1ed12e8310">;

export type CodecTypes = PgTypes;
export type LaneCodecTypes = CodecTypes;
export type QueryOperationTypes = PgTargetQueryOps<CodecTypes>;
export type AggregateTypes = {
  readonly avg: {
    readonly byCodec: {
      readonly "pg/float4@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/float8@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/float@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int2@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/interval-string@1": {
        readonly output: "pg/interval-string@1";
        readonly nullable: true;
      };
      readonly "pg/interval@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/numeric-bignumber@1": {
        readonly output: "pg/numeric-bignumber@1";
        readonly nullable: true;
      };
      readonly "pg/numeric@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/time-string@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/time-temporal@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "sql/float@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
    };
  };
  readonly avgDecimal: {
    readonly byCodec: {
      readonly "pg/int2@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/numeric-bignumber@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/numeric@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
    };
  };
  readonly count: {
    readonly byCodec: {};
    readonly withoutInput: {
      readonly output: "pg/int8number@1";
      readonly nullable: false;
    };
    readonly anyInput: {
      readonly output: "pg/int8number@1";
      readonly nullable: false;
    };
  };
  readonly countBigInt: {
    readonly byCodec: {};
    readonly withoutInput: {
      readonly output: "pg/int8@1";
      readonly nullable: false;
    };
    readonly anyInput: {
      readonly output: "pg/int8@1";
      readonly nullable: false;
    };
  };
  readonly max: {
    readonly byCodec: {
      readonly "pg/char@1": {
        readonly output: "pg/char@1";
        readonly nullable: true;
      };
      readonly "pg/date-string@1": {
        readonly output: "pg/date-string@1";
        readonly nullable: true;
      };
      readonly "pg/date-temporal@1": {
        readonly output: "pg/date-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/enum@1": {
        readonly output: "pg/enum@1";
        readonly nullable: true;
      };
      readonly "pg/float4@1": {
        readonly output: "pg/float4@1";
        readonly nullable: true;
      };
      readonly "pg/float8@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/float@1": {
        readonly output: "pg/float@1";
        readonly nullable: true;
      };
      readonly "pg/inet@1": {
        readonly output: "pg/inet@1";
        readonly nullable: true;
      };
      readonly "pg/int2@1": {
        readonly output: "pg/int2@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/int4@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/int@1";
        readonly nullable: true;
      };
      readonly "pg/interval-string@1": {
        readonly output: "pg/interval-string@1";
        readonly nullable: true;
      };
      readonly "pg/interval@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/money@1": {
        readonly output: "pg/money@1";
        readonly nullable: true;
      };
      readonly "pg/numeric-bignumber@1": {
        readonly output: "pg/numeric-bignumber@1";
        readonly nullable: true;
      };
      readonly "pg/numeric@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/oid@1": {
        readonly output: "pg/oid@1";
        readonly nullable: true;
      };
      readonly "pg/text-array@1": {
        readonly output: "pg/text-array@1";
        readonly nullable: true;
      };
      readonly "pg/text@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
      readonly "pg/time-string@1": {
        readonly output: "pg/time-string@1";
        readonly nullable: true;
      };
      readonly "pg/time-temporal@1": {
        readonly output: "pg/time-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-date@1": {
        readonly output: "pg/timestamp-date@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-instant@1": {
        readonly output: "pg/timestamp-instant@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-string@1": {
        readonly output: "pg/timestamp-string@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-temporal@1": {
        readonly output: "pg/timestamp-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-date@1": {
        readonly output: "pg/timestamptz-date@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-string@1": {
        readonly output: "pg/timestamptz-string@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-temporal@1": {
        readonly output: "pg/timestamptz-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timetz@1": {
        readonly output: "pg/timetz@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "pg/varchar@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
      readonly "sql/char@1": {
        readonly output: "sql/char@1";
        readonly nullable: true;
      };
      readonly "sql/float@1": {
        readonly output: "sql/float@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "sql/int@1";
        readonly nullable: true;
      };
      readonly "sql/text@1": {
        readonly output: "sql/text@1";
        readonly nullable: true;
      };
      readonly "sql/varchar@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
    };
  };
  readonly min: {
    readonly byCodec: {
      readonly "pg/char@1": {
        readonly output: "pg/char@1";
        readonly nullable: true;
      };
      readonly "pg/date-string@1": {
        readonly output: "pg/date-string@1";
        readonly nullable: true;
      };
      readonly "pg/date-temporal@1": {
        readonly output: "pg/date-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/enum@1": {
        readonly output: "pg/enum@1";
        readonly nullable: true;
      };
      readonly "pg/float4@1": {
        readonly output: "pg/float4@1";
        readonly nullable: true;
      };
      readonly "pg/float8@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/float@1": {
        readonly output: "pg/float@1";
        readonly nullable: true;
      };
      readonly "pg/inet@1": {
        readonly output: "pg/inet@1";
        readonly nullable: true;
      };
      readonly "pg/int2@1": {
        readonly output: "pg/int2@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/int4@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/int@1";
        readonly nullable: true;
      };
      readonly "pg/interval-string@1": {
        readonly output: "pg/interval-string@1";
        readonly nullable: true;
      };
      readonly "pg/interval@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/money@1": {
        readonly output: "pg/money@1";
        readonly nullable: true;
      };
      readonly "pg/numeric-bignumber@1": {
        readonly output: "pg/numeric-bignumber@1";
        readonly nullable: true;
      };
      readonly "pg/numeric@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/oid@1": {
        readonly output: "pg/oid@1";
        readonly nullable: true;
      };
      readonly "pg/text-array@1": {
        readonly output: "pg/text-array@1";
        readonly nullable: true;
      };
      readonly "pg/text@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
      readonly "pg/time-string@1": {
        readonly output: "pg/time-string@1";
        readonly nullable: true;
      };
      readonly "pg/time-temporal@1": {
        readonly output: "pg/time-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-date@1": {
        readonly output: "pg/timestamp-date@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-instant@1": {
        readonly output: "pg/timestamp-instant@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-string@1": {
        readonly output: "pg/timestamp-string@1";
        readonly nullable: true;
      };
      readonly "pg/timestamp-temporal@1": {
        readonly output: "pg/timestamp-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-date@1": {
        readonly output: "pg/timestamptz-date@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-string@1": {
        readonly output: "pg/timestamptz-string@1";
        readonly nullable: true;
      };
      readonly "pg/timestamptz-temporal@1": {
        readonly output: "pg/timestamptz-temporal@1";
        readonly nullable: true;
      };
      readonly "pg/timetz@1": {
        readonly output: "pg/timetz@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "pg/varchar@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
      readonly "sql/char@1": {
        readonly output: "sql/char@1";
        readonly nullable: true;
      };
      readonly "sql/float@1": {
        readonly output: "sql/float@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "sql/int@1";
        readonly nullable: true;
      };
      readonly "sql/text@1": {
        readonly output: "sql/text@1";
        readonly nullable: true;
      };
      readonly "sql/varchar@1": {
        readonly output: "pg/text@1";
        readonly nullable: true;
      };
    };
  };
  readonly sum: {
    readonly byCodec: {
      readonly "pg/float4@1": {
        readonly output: "pg/float4@1";
        readonly nullable: true;
      };
      readonly "pg/float8@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/float@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "pg/int2@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
      readonly "pg/interval-string@1": {
        readonly output: "pg/interval-string@1";
        readonly nullable: true;
      };
      readonly "pg/interval@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/money@1": {
        readonly output: "pg/money@1";
        readonly nullable: true;
      };
      readonly "pg/numeric-bignumber@1": {
        readonly output: "pg/numeric-bignumber@1";
        readonly nullable: true;
      };
      readonly "pg/numeric@1": {
        readonly output: "pg/numeric@1";
        readonly nullable: true;
      };
      readonly "pg/time-string@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/time-temporal@1": {
        readonly output: "pg/interval@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "sql/float@1": {
        readonly output: "pg/float8@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "pg/int8number@1";
        readonly nullable: true;
      };
    };
  };
  readonly sumBigInt: {
    readonly byCodec: {
      readonly "pg/int2@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
      readonly "pg/int4@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
      readonly "pg/int8@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "pg/int8number@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "pg/int@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
      readonly "pg/unboundedint@1": {
        readonly output: "pg/unboundedint@1";
        readonly nullable: true;
      };
      readonly "sql/int@1": {
        readonly output: "pg/int8@1";
        readonly nullable: true;
      };
    };
  };
};
type DefaultLiteralValue<
  CodecId extends string,
  Encoded,
> = CodecId extends keyof CodecTypes
  ? Encoded extends CodecTypes[CodecId]["json"]
    ? Encoded
    : CodecTypes[CodecId]["json"]
  : Encoded;
type ParameterizedOutputTypeFunctions = PgParameterizedOutputTypes;

type FieldTypeOverrides = {};
export type FieldOutputTypes = FieldTypesFromDomain<
  ContractBase["domain"]["namespaces"],
  CodecTypes,
  ParameterizedOutputTypeFunctions,
  FieldTypeOverrides,
  "output",
  ContractBase["storage"]["namespaces"]
>;
export type FieldInputTypes = FieldTypesFromDomain<
  ContractBase["domain"]["namespaces"],
  CodecTypes,
  ParameterizedOutputTypeFunctions,
  FieldTypeOverrides,
  "input",
  ContractBase["storage"]["namespaces"]
>;
type ColumnTypeOverrides = {};
export type StorageColumnTypes = ColumnTypesFromStorage<
  ContractBase["storage"],
  CodecTypes,
  ParameterizedOutputTypeFunctions,
  ColumnTypeOverrides,
  "output"
>;
export type StorageColumnInputTypes = ColumnTypesFromStorage<
  ContractBase["storage"],
  CodecTypes,
  ParameterizedOutputTypeFunctions,
  ColumnTypeOverrides,
  "input"
>;

export namespace Models {
  export type public_AcessosPerfil = {
    criadoEm: FieldOutputTypes["public"]["AcessosPerfil"]["criadoEm"];
    id: FieldOutputTypes["public"]["AcessosPerfil"]["id"];
    perfilId: FieldOutputTypes["public"]["AcessosPerfil"]["perfilId"];
    perfilNome: FieldOutputTypes["public"]["AcessosPerfil"]["perfilNome"];
    quemViuId: FieldOutputTypes["public"]["AcessosPerfil"]["quemViuId"];
    quemViuNome: FieldOutputTypes["public"]["AcessosPerfil"]["quemViuNome"];
    perfil: public_PerfilUsuario | null;
    quemViu: public_Pessoas | null;
    readonly [RelationKeys]?: "perfil" | "quemViu";
  };
  export type public_Compras = {
    id: FieldOutputTypes["public"]["Compras"]["id"];
    item: FieldOutputTypes["public"]["Compras"]["item"];
    preco: FieldOutputTypes["public"]["Compras"]["preco"];
    quantidade: FieldOutputTypes["public"]["Compras"]["quantidade"];
    setor: FieldOutputTypes["public"]["Compras"]["setor"];
    readonly [RelationKeys]?: never;
  };
  export type public_Fornecedores = {
    bairro: FieldOutputTypes["public"]["Fornecedores"]["bairro"];
    cep: FieldOutputTypes["public"]["Fornecedores"]["cep"];
    cidade: FieldOutputTypes["public"]["Fornecedores"]["cidade"];
    cnpj: FieldOutputTypes["public"]["Fornecedores"]["cnpj"];
    email: FieldOutputTypes["public"]["Fornecedores"]["email"];
    endereco: FieldOutputTypes["public"]["Fornecedores"]["endereco"];
    estado: FieldOutputTypes["public"]["Fornecedores"]["estado"];
    id: FieldOutputTypes["public"]["Fornecedores"]["id"];
    nome: FieldOutputTypes["public"]["Fornecedores"]["nome"];
    telefone: FieldOutputTypes["public"]["Fornecedores"]["telefone"];
    produtoFornecedores: public_ProdutoFornecedores[];
    solicitacoesCompras: public_SolicitacoesCompras[];
    readonly [RelationKeys]?: "produtoFornecedores" | "solicitacoesCompras";
  };
  export type public_Leads = {
    criadoEm: FieldOutputTypes["public"]["Leads"]["criadoEm"];
    id: FieldOutputTypes["public"]["Leads"]["id"];
    nome: FieldOutputTypes["public"]["Leads"]["nome"];
    precisa: FieldOutputTypes["public"]["Leads"]["precisa"];
    whatsapp: FieldOutputTypes["public"]["Leads"]["whatsapp"];
    readonly [RelationKeys]?: never;
  };
  export type public_Marketing = {
    id: FieldOutputTypes["public"]["Marketing"]["id"];
    item: FieldOutputTypes["public"]["Marketing"]["item"];
    preco: FieldOutputTypes["public"]["Marketing"]["preco"];
    quantidade: FieldOutputTypes["public"]["Marketing"]["quantidade"];
    setor: FieldOutputTypes["public"]["Marketing"]["setor"];
    readonly [RelationKeys]?: never;
  };
  export type public_MetaVendas = {
    atualizadoEm: FieldOutputTypes["public"]["MetaVendas"]["atualizadoEm"];
    id: FieldOutputTypes["public"]["MetaVendas"]["id"];
    valor: FieldOutputTypes["public"]["MetaVendas"]["valor"];
    readonly [RelationKeys]?: never;
  };
  export type public_PedidoItens = {
    id: FieldOutputTypes["public"]["PedidoItens"]["id"];
    pedidoId: FieldOutputTypes["public"]["PedidoItens"]["pedidoId"];
    precoUnitario: FieldOutputTypes["public"]["PedidoItens"]["precoUnitario"];
    produtoId: FieldOutputTypes["public"]["PedidoItens"]["produtoId"];
    produtoNome: FieldOutputTypes["public"]["PedidoItens"]["produtoNome"];
    quantidade: FieldOutputTypes["public"]["PedidoItens"]["quantidade"];
    subtotal: FieldOutputTypes["public"]["PedidoItens"]["subtotal"];
    pedido: public_Pedidos;
    produto: public_Produtos | null;
    readonly [RelationKeys]?: "pedido" | "produto";
  };
  export type public_Pedidos = {
    clienteNome: FieldOutputTypes["public"]["Pedidos"]["clienteNome"];
    criadoEm: FieldOutputTypes["public"]["Pedidos"]["criadoEm"];
    id: FieldOutputTypes["public"]["Pedidos"]["id"];
    pessoaId: FieldOutputTypes["public"]["Pedidos"]["pessoaId"];
    status: FieldOutputTypes["public"]["Pedidos"]["status"];
    valorTotal: FieldOutputTypes["public"]["Pedidos"]["valorTotal"];
    pedidoItens: public_PedidoItens[];
    pessoa: public_Pessoas | null;
    readonly [RelationKeys]?: "pedidoItens" | "pessoa";
  };
  export type public_PerfilUsuario = {
    bio: FieldOutputTypes["public"]["PerfilUsuario"]["bio"];
    cargo: FieldOutputTypes["public"]["PerfilUsuario"]["cargo"];
    foto: FieldOutputTypes["public"]["PerfilUsuario"]["foto"];
    id: FieldOutputTypes["public"]["PerfilUsuario"]["id"];
    instagram: FieldOutputTypes["public"]["PerfilUsuario"]["instagram"];
    pessoaId: FieldOutputTypes["public"]["PerfilUsuario"]["pessoaId"];
    whatsapp: FieldOutputTypes["public"]["PerfilUsuario"]["whatsapp"];
    acessosPerfils: public_AcessosPerfil[];
    pessoa: public_Pessoas | null;
    readonly [RelationKeys]?: "acessosPerfils" | "pessoa";
  };
  export type public_Pessoas = {
    email: FieldOutputTypes["public"]["Pessoas"]["email"];
    id: FieldOutputTypes["public"]["Pessoas"]["id"];
    idade: FieldOutputTypes["public"]["Pessoas"]["idade"];
    nome: FieldOutputTypes["public"]["Pessoas"]["nome"];
    senha: FieldOutputTypes["public"]["Pessoas"]["senha"];
    setor: FieldOutputTypes["public"]["Pessoas"]["setor"];
    setores: FieldOutputTypes["public"]["Pessoas"]["setores"];
    telefone: FieldOutputTypes["public"]["Pessoas"]["telefone"];
    usuario: FieldOutputTypes["public"]["Pessoas"]["usuario"];
    acessosPerfils: public_AcessosPerfil[];
    pedidos: public_Pedidos[];
    perfilUsuarios: public_PerfilUsuario[];
    readonly [RelationKeys]?: "acessosPerfils" | "pedidos" | "perfilUsuarios";
  };
  export type public_ProdutoFornecedores = {
    fornecedorId: FieldOutputTypes["public"]["ProdutoFornecedores"]["fornecedorId"];
    id: FieldOutputTypes["public"]["ProdutoFornecedores"]["id"];
    prazoEntregaDias: FieldOutputTypes["public"]["ProdutoFornecedores"]["prazoEntregaDias"];
    precoAtacado: FieldOutputTypes["public"]["ProdutoFornecedores"]["precoAtacado"];
    produtoId: FieldOutputTypes["public"]["ProdutoFornecedores"]["produtoId"];
    quantidadeMinima: FieldOutputTypes["public"]["ProdutoFornecedores"]["quantidadeMinima"];
    fornecedor: public_Fornecedores;
    produto: public_Produtos;
    readonly [RelationKeys]?: "fornecedor" | "produto";
  };
  export type public_Produtos = {
    criadoEm: FieldOutputTypes["public"]["Produtos"]["criadoEm"];
    descricao: FieldOutputTypes["public"]["Produtos"]["descricao"];
    id: FieldOutputTypes["public"]["Produtos"]["id"];
    imagemUrl: FieldOutputTypes["public"]["Produtos"]["imagemUrl"];
    nome: FieldOutputTypes["public"]["Produtos"]["nome"];
    preco: FieldOutputTypes["public"]["Produtos"]["preco"];
    quantidade: FieldOutputTypes["public"]["Produtos"]["quantidade"];
    setor: FieldOutputTypes["public"]["Produtos"]["setor"];
    pedidoItens: public_PedidoItens[];
    produtoFornecedores: public_ProdutoFornecedores[];
    solicitacoesCompras: public_SolicitacoesCompras[];
    vendasRealizadas: public_VendasRealizadas[];
    readonly [RelationKeys]?:
      | "pedidoItens"
      | "produtoFornecedores"
      | "solicitacoesCompras"
      | "vendasRealizadas";
  };
  export type public_SolicitacoesCompras = {
    criadoEm: FieldOutputTypes["public"]["SolicitacoesCompras"]["criadoEm"];
    empresa: FieldOutputTypes["public"]["SolicitacoesCompras"]["empresa"];
    fornecedorId: FieldOutputTypes["public"]["SolicitacoesCompras"]["fornecedorId"];
    id: FieldOutputTypes["public"]["SolicitacoesCompras"]["id"];
    precoAtacado: FieldOutputTypes["public"]["SolicitacoesCompras"]["precoAtacado"];
    produtoId: FieldOutputTypes["public"]["SolicitacoesCompras"]["produtoId"];
    produtoNome: FieldOutputTypes["public"]["SolicitacoesCompras"]["produtoNome"];
    quantidade: FieldOutputTypes["public"]["SolicitacoesCompras"]["quantidade"];
    solicitadoPor: FieldOutputTypes["public"]["SolicitacoesCompras"]["solicitadoPor"];
    status: FieldOutputTypes["public"]["SolicitacoesCompras"]["status"];
    valorTotal: FieldOutputTypes["public"]["SolicitacoesCompras"]["valorTotal"];
    fornecedor: public_Fornecedores | null;
    produto: public_Produtos | null;
    readonly [RelationKeys]?: "fornecedor" | "produto";
  };
  export type public_Usuarios = {
    id: FieldOutputTypes["public"]["Usuarios"]["id"];
    senha: FieldOutputTypes["public"]["Usuarios"]["senha"];
    tipo: FieldOutputTypes["public"]["Usuarios"]["tipo"];
    usuario: FieldOutputTypes["public"]["Usuarios"]["usuario"];
    readonly [RelationKeys]?: never;
  };
  export type public_Vendas = {
    id: FieldOutputTypes["public"]["Vendas"]["id"];
    item: FieldOutputTypes["public"]["Vendas"]["item"];
    preco: FieldOutputTypes["public"]["Vendas"]["preco"];
    quantidade: FieldOutputTypes["public"]["Vendas"]["quantidade"];
    setor: FieldOutputTypes["public"]["Vendas"]["setor"];
    readonly [RelationKeys]?: never;
  };
  export type public_VendasRealizadas = {
    criadoEm: FieldOutputTypes["public"]["VendasRealizadas"]["criadoEm"];
    id: FieldOutputTypes["public"]["VendasRealizadas"]["id"];
    produtoId: FieldOutputTypes["public"]["VendasRealizadas"]["produtoId"];
    produtoNome: FieldOutputTypes["public"]["VendasRealizadas"]["produtoNome"];
    quantidade: FieldOutputTypes["public"]["VendasRealizadas"]["quantidade"];
    valorTotal: FieldOutputTypes["public"]["VendasRealizadas"]["valorTotal"];
    vendedorId: FieldOutputTypes["public"]["VendasRealizadas"]["vendedorId"];
    vendedorNome: FieldOutputTypes["public"]["VendasRealizadas"]["vendedorNome"];
    produto: public_Produtos | null;
    readonly [RelationKeys]?: "produto";
  };
}

export declare const models: {
  public: {
    AcessosPerfil: Models.public_AcessosPerfil;
    Compras: Models.public_Compras;
    Fornecedores: Models.public_Fornecedores;
    Leads: Models.public_Leads;
    Marketing: Models.public_Marketing;
    MetaVendas: Models.public_MetaVendas;
    PedidoItens: Models.public_PedidoItens;
    Pedidos: Models.public_Pedidos;
    PerfilUsuario: Models.public_PerfilUsuario;
    Pessoas: Models.public_Pessoas;
    ProdutoFornecedores: Models.public_ProdutoFornecedores;
    Produtos: Models.public_Produtos;
    SolicitacoesCompras: Models.public_SolicitacoesCompras;
    Usuarios: Models.public_Usuarios;
    Vendas: Models.public_Vendas;
    VendasRealizadas: Models.public_VendasRealizadas;
  };
};

export type TypeMaps = TypeMapsType<
  CodecTypes,
  QueryOperationTypes,
  FieldOutputTypes,
  FieldInputTypes,
  StorageColumnTypes,
  StorageColumnInputTypes,
  AggregateTypes
>;

type ContractBase = Omit<
  ContractType<{
    readonly namespaces: {
      readonly public: {
        readonly id: "public";
        readonly kind: "postgres-schema";
        readonly entries: {
          readonly table: {
            readonly acessos_perfil: {
              columns: {
                readonly criado_em: {
                  readonly dataType: "pg/timestamp";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly perfil_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly perfil_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly quem_viu_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly quem_viu_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "acessos_perfil_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "acessos_perfil";
                    readonly columns: readonly ["perfil_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "perfil_usuario";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "acessos_perfil_perfil_id_fkey";
                },
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "acessos_perfil";
                    readonly columns: readonly ["quem_viu_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pessoas";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "acessos_perfil_quem_viu_id_fkey";
                },
              ];
            };
            readonly compras: {
              columns: {
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly item: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly preco: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: true;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly setor: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "compras"
                    >;
                  };
                  readonly typeParams: { readonly length: 50 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "compras_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly fornecedores: {
              columns: {
                readonly bairro: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly cep: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 9 };
                  readonly many: false;
                };
                readonly cidade: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly cnpj: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly email: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly endereco: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 255 };
                  readonly many: false;
                };
                readonly estado: {
                  readonly dataType: "pg/char";
                  readonly codecId: "sql/char@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 2 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 150 };
                  readonly many: false;
                };
                readonly telefone: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 30 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "fornecedores_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly leads: {
              columns: {
                readonly criado_em: {
                  readonly dataType: "pg/timestamp";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly precisa: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly whatsapp: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "leads_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly marketing: {
              columns: {
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly item: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly preco: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: true;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly setor: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "marketing"
                    >;
                  };
                  readonly typeParams: { readonly length: 50 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "marketing_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly meta_vendas: {
              columns: {
                readonly atualizado_em: {
                  readonly dataType: "pg/timestamp";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/int4@1", 1>;
                  };
                  readonly many: false;
                };
                readonly valor: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "pg/numeric-bignumber@1",
                      "10000.00"
                    >;
                  };
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "meta_vendas_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly pedido_itens: {
              columns: {
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly pedido_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly preco_unitario: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly produto_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly produto_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly subtotal: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "pedido_itens_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pedido_itens";
                    readonly columns: readonly ["pedido_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pedidos";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "pedido_itens_pedido_id_fkey";
                },
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pedido_itens";
                    readonly columns: readonly ["produto_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produtos";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "pedido_itens_produto_id_fkey";
                },
              ];
            };
            readonly pedidos: {
              columns: {
                readonly cliente_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly criado_em: {
                  readonly dataType: "pg/timestamptz";
                  readonly codecId: "pg/timestamptz-date@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly pessoa_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly status: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "confirmado"
                    >;
                  };
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly valor_total: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "pg/numeric-bignumber@1",
                      "0.00"
                    >;
                  };
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "pedidos_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pedidos";
                    readonly columns: readonly ["pessoa_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pessoas";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "pedidos_pessoa_id_fkey";
                },
              ];
            };
            readonly perfil_usuario: {
              columns: {
                readonly bio: {
                  readonly dataType: "pg/text";
                  readonly codecId: "pg/text@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly cargo: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly foto: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 255 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly instagram: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly pessoa_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly whatsapp: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "perfil_usuario_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "perfil_usuario";
                    readonly columns: readonly ["pessoa_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "pessoas";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "perfil_usuario_pessoa_id_fkey";
                },
              ];
            };
            readonly pessoas: {
              columns: {
                readonly email: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly idade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly senha: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly setor: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "admin"
                    >;
                  };
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly setores: {
                  readonly dataType: "pg/text";
                  readonly codecId: "pg/text@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "pg/text@1",
                      readonly ["admin"]
                    >;
                  };
                  readonly many: { readonly elementNullable: true };
                };
                readonly telefone: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly usuario: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 50 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "pessoas_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly produto_fornecedores: {
              columns: {
                readonly fornecedor_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly prazo_entrega_dias: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly preco_atacado: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly produto_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly quantidade_minima: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/int4@1", 50>;
                  };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "produto_fornecedores_pkey";
              };
              uniques: readonly [
                {
                  readonly columns: readonly ["produto_id", "fornecedor_id"];
                  readonly name: "produto_fornecedores_produto_id_fornecedor_id_key";
                },
              ];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produto_fornecedores";
                    readonly columns: readonly ["fornecedor_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "fornecedores";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "produto_fornecedores_fornecedor_id_fkey";
                },
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produto_fornecedores";
                    readonly columns: readonly ["produto_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produtos";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "produto_fornecedores_produto_id_fkey";
                },
              ];
            };
            readonly produtos: {
              columns: {
                readonly criado_em: {
                  readonly dataType: "pg/timestamptz";
                  readonly codecId: "pg/timestamptz-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly descricao: {
                  readonly dataType: "pg/text";
                  readonly codecId: "pg/text@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/text@1", "">;
                  };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly imagem_url: {
                  readonly dataType: "pg/text";
                  readonly codecId: "pg/text@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/text@1", "">;
                  };
                  readonly many: false;
                };
                readonly nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly preco: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/int4@1", 0>;
                  };
                  readonly many: false;
                };
                readonly setor: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "vendas"
                    >;
                  };
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "produtos_pkey";
              };
              uniques: readonly [
                {
                  readonly columns: readonly ["nome"];
                  readonly name: "produtos_nome_key";
                },
              ];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly solicitacoes_compras: {
              columns: {
                readonly criado_em: {
                  readonly dataType: "pg/timestamp";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly empresa: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly fornecedor_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly preco_atacado: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: true;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly produto_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly produto_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly solicitado_por: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly status: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "pendente"
                    >;
                  };
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly valor_total: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: true;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "solicitacoes_compras_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "solicitacoes_compras";
                    readonly columns: readonly ["fornecedor_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "fornecedores";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "solicitacoes_compras_fornecedor_id_fkey";
                },
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "solicitacoes_compras";
                    readonly columns: readonly ["produto_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produtos";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "solicitacoes_compras_produto_id_fkey";
                },
              ];
            };
            readonly usuarios: {
              columns: {
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly senha: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly tipo: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 20 };
                  readonly many: false;
                };
                readonly usuario: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 50 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "usuarios_pkey";
              };
              uniques: readonly [
                {
                  readonly columns: readonly ["usuario"];
                  readonly name: "usuarios_usuario_key";
                },
              ];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly vendas: {
              columns: {
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly item: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: false;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly preco: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: true;
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly many: false;
                };
                readonly setor: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "sql/varchar@1",
                      "vendas"
                    >;
                  };
                  readonly typeParams: { readonly length: 50 };
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "vendas_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [];
            };
            readonly vendas_realizadas: {
              columns: {
                readonly criado_em: {
                  readonly dataType: "pg/timestamp";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly nullable: true;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "now()";
                  };
                  readonly typeParams: { readonly precision: 6 };
                  readonly many: false;
                };
                readonly id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "function";
                    readonly expression: "autoincrement()";
                  };
                  readonly many: false;
                };
                readonly produto_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly produto_nome: {
                  readonly dataType: "pg/varchar";
                  readonly codecId: "sql/varchar@1";
                  readonly nullable: true;
                  readonly typeParams: { readonly length: 100 };
                  readonly many: false;
                };
                readonly quantidade: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<"pg/int4@1", 1>;
                  };
                  readonly many: false;
                };
                readonly valor_total: {
                  readonly dataType: "pg/numeric";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly nullable: false;
                  readonly default: {
                    readonly kind: "literal";
                    readonly value: DefaultLiteralValue<
                      "pg/numeric-bignumber@1",
                      "0.00"
                    >;
                  };
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                  readonly many: false;
                };
                readonly vendedor_id: {
                  readonly dataType: "pg/int4";
                  readonly codecId: "pg/int4@1";
                  readonly nullable: true;
                  readonly many: false;
                };
                readonly vendedor_nome: {
                  readonly dataType: "pg/text";
                  readonly codecId: "pg/text@1";
                  readonly nullable: true;
                  readonly many: false;
                };
              };
              primaryKey: {
                readonly columns: readonly ["id"];
                readonly name: "vendas_realizadas_pkey";
              };
              uniques: readonly [];
              indexes: readonly [];
              foreignKeys: readonly [
                {
                  readonly source: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "vendas_realizadas";
                    readonly columns: readonly ["produto_id"];
                  };
                  readonly target: {
                    readonly namespaceId: "public" & NamespaceId;
                    readonly tableName: "produtos";
                    readonly columns: readonly ["id"];
                  };
                  readonly name: "vendas_realizadas_produto_id_fkey";
                },
              ];
            };
          };
        };
      };
    };
    readonly storageHash: StorageHash;
  }>,
  "roots" | "domain"
> & {
  readonly target: "postgres";
  readonly targetFamily: "sql";
  readonly roots: {
    readonly acessos_perfil: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "AcessosPerfil";
    };
    readonly compras: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Compras";
    };
    readonly fornecedores: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Fornecedores";
    };
    readonly leads: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Leads";
    };
    readonly marketing: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Marketing";
    };
    readonly meta_vendas: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "MetaVendas";
    };
    readonly pedido_itens: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "PedidoItens";
    };
    readonly pedidos: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Pedidos";
    };
    readonly perfil_usuario: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "PerfilUsuario";
    };
    readonly pessoas: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Pessoas";
    };
    readonly produto_fornecedores: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "ProdutoFornecedores";
    };
    readonly produtos: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Produtos";
    };
    readonly solicitacoes_compras: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "SolicitacoesCompras";
    };
    readonly usuarios: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Usuarios";
    };
    readonly vendas: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "Vendas";
    };
    readonly vendas_realizadas: {
      readonly namespace: "public" & NamespaceId;
      readonly model: "VendasRealizadas";
    };
  };
  readonly domain: {
    readonly namespaces: {
      readonly public: {
        readonly models: {
          readonly AcessosPerfil: {
            readonly fields: {
              readonly criadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly perfilId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly perfilNome: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly quemViuId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly quemViuNome: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
            };
            readonly relations: {
              readonly perfil: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "PerfilUsuario";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["perfilId"];
                  readonly targetFields: readonly ["id"];
                };
              };
              readonly quemViu: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Pessoas";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["quemViuId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "acessos_perfil";
              readonly namespaceId: "public";
              readonly fields: {
                readonly criadoEm: { readonly column: "criado_em" };
                readonly id: { readonly column: "id" };
                readonly perfilId: { readonly column: "perfil_id" };
                readonly perfilNome: { readonly column: "perfil_nome" };
                readonly quemViuId: { readonly column: "quem_viu_id" };
                readonly quemViuNome: { readonly column: "quem_viu_nome" };
              };
            };
          };
          readonly Compras: {
            readonly fields: {
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly item: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly preco: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly quantidade: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly setor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 50 };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "compras";
              readonly namespaceId: "public";
              readonly fields: {
                readonly id: { readonly column: "id" };
                readonly item: { readonly column: "item" };
                readonly preco: { readonly column: "preco" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly setor: { readonly column: "setor" };
              };
            };
          };
          readonly Fornecedores: {
            readonly fields: {
              readonly bairro: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly cep: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 9 };
                };
              };
              readonly cidade: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly cnpj: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly email: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly endereco: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 255 };
                };
              };
              readonly estado: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/char@1";
                  readonly typeParams: { readonly length: 2 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly nome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 150 };
                };
              };
              readonly telefone: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 30 };
                };
              };
            };
            readonly relations: {
              readonly produtoFornecedores: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "ProdutoFornecedores";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["fornecedorId"];
                };
              };
              readonly solicitacoesCompras: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "SolicitacoesCompras";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["fornecedorId"];
                };
              };
            };
            readonly storage: {
              readonly table: "fornecedores";
              readonly namespaceId: "public";
              readonly fields: {
                readonly bairro: { readonly column: "bairro" };
                readonly cep: { readonly column: "cep" };
                readonly cidade: { readonly column: "cidade" };
                readonly cnpj: { readonly column: "cnpj" };
                readonly email: { readonly column: "email" };
                readonly endereco: { readonly column: "endereco" };
                readonly estado: { readonly column: "estado" };
                readonly id: { readonly column: "id" };
                readonly nome: { readonly column: "nome" };
                readonly telefone: { readonly column: "telefone" };
              };
            };
          };
          readonly Leads: {
            readonly fields: {
              readonly criadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly nome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly precisa: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly whatsapp: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "leads";
              readonly namespaceId: "public";
              readonly fields: {
                readonly criadoEm: { readonly column: "criado_em" };
                readonly id: { readonly column: "id" };
                readonly nome: { readonly column: "nome" };
                readonly precisa: { readonly column: "precisa" };
                readonly whatsapp: { readonly column: "whatsapp" };
              };
            };
          };
          readonly Marketing: {
            readonly fields: {
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly item: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly preco: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly quantidade: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly setor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 50 };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "marketing";
              readonly namespaceId: "public";
              readonly fields: {
                readonly id: { readonly column: "id" };
                readonly item: { readonly column: "item" };
                readonly preco: { readonly column: "preco" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly setor: { readonly column: "setor" };
              };
            };
          };
          readonly MetaVendas: {
            readonly fields: {
              readonly atualizadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly valor: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "meta_vendas";
              readonly namespaceId: "public";
              readonly fields: {
                readonly atualizadoEm: { readonly column: "atualizado_em" };
                readonly id: { readonly column: "id" };
                readonly valor: { readonly column: "valor" };
              };
            };
          };
          readonly PedidoItens: {
            readonly fields: {
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly pedidoId: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly precoUnitario: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly produtoId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly produtoNome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly quantidade: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly subtotal: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
            };
            readonly relations: {
              readonly pedido: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Pedidos";
                };
                readonly cardinality: "N:1";
                readonly nullable: false;
                readonly on: {
                  readonly localFields: readonly ["pedidoId"];
                  readonly targetFields: readonly ["id"];
                };
              };
              readonly produto: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Produtos";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["produtoId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "pedido_itens";
              readonly namespaceId: "public";
              readonly fields: {
                readonly id: { readonly column: "id" };
                readonly pedidoId: { readonly column: "pedido_id" };
                readonly precoUnitario: { readonly column: "preco_unitario" };
                readonly produtoId: { readonly column: "produto_id" };
                readonly produtoNome: { readonly column: "produto_nome" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly subtotal: { readonly column: "subtotal" };
              };
            };
          };
          readonly Pedidos: {
            readonly fields: {
              readonly clienteNome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly criadoEm: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamptz-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly pessoaId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly status: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly valorTotal: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
            };
            readonly relations: {
              readonly pedidoItens: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "PedidoItens";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["pedidoId"];
                };
              };
              readonly pessoa: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Pessoas";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["pessoaId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "pedidos";
              readonly namespaceId: "public";
              readonly fields: {
                readonly clienteNome: { readonly column: "cliente_nome" };
                readonly criadoEm: { readonly column: "criado_em" };
                readonly id: { readonly column: "id" };
                readonly pessoaId: { readonly column: "pessoa_id" };
                readonly status: { readonly column: "status" };
                readonly valorTotal: { readonly column: "valor_total" };
              };
            };
          };
          readonly PerfilUsuario: {
            readonly fields: {
              readonly bio: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/text@1";
                };
              };
              readonly cargo: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly foto: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 255 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly instagram: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly pessoaId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly whatsapp: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
            };
            readonly relations: {
              readonly acessosPerfils: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "AcessosPerfil";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["perfilId"];
                };
              };
              readonly pessoa: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Pessoas";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["pessoaId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "perfil_usuario";
              readonly namespaceId: "public";
              readonly fields: {
                readonly bio: { readonly column: "bio" };
                readonly cargo: { readonly column: "cargo" };
                readonly foto: { readonly column: "foto" };
                readonly id: { readonly column: "id" };
                readonly instagram: { readonly column: "instagram" };
                readonly pessoaId: { readonly column: "pessoa_id" };
                readonly whatsapp: { readonly column: "whatsapp" };
              };
            };
          };
          readonly Pessoas: {
            readonly fields: {
              readonly email: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly idade: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly nome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly senha: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly setor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly setores: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/text@1";
                };
                readonly many: { readonly elementNullable: true };
              };
              readonly telefone: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly usuario: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 50 };
                };
              };
            };
            readonly relations: {
              readonly acessosPerfils: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "AcessosPerfil";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["quemViuId"];
                };
              };
              readonly pedidos: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Pedidos";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["pessoaId"];
                };
              };
              readonly perfilUsuarios: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "PerfilUsuario";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["pessoaId"];
                };
              };
            };
            readonly storage: {
              readonly table: "pessoas";
              readonly namespaceId: "public";
              readonly fields: {
                readonly email: { readonly column: "email" };
                readonly id: { readonly column: "id" };
                readonly idade: { readonly column: "idade" };
                readonly nome: { readonly column: "nome" };
                readonly senha: { readonly column: "senha" };
                readonly setor: { readonly column: "setor" };
                readonly setores: { readonly column: "setores" };
                readonly telefone: { readonly column: "telefone" };
                readonly usuario: { readonly column: "usuario" };
              };
            };
          };
          readonly ProdutoFornecedores: {
            readonly fields: {
              readonly fornecedorId: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly prazoEntregaDias: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly precoAtacado: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly produtoId: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly quantidadeMinima: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
            };
            readonly relations: {
              readonly fornecedor: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Fornecedores";
                };
                readonly cardinality: "N:1";
                readonly nullable: false;
                readonly on: {
                  readonly localFields: readonly ["fornecedorId"];
                  readonly targetFields: readonly ["id"];
                };
              };
              readonly produto: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Produtos";
                };
                readonly cardinality: "N:1";
                readonly nullable: false;
                readonly on: {
                  readonly localFields: readonly ["produtoId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "produto_fornecedores";
              readonly namespaceId: "public";
              readonly fields: {
                readonly fornecedorId: { readonly column: "fornecedor_id" };
                readonly id: { readonly column: "id" };
                readonly prazoEntregaDias: {
                  readonly column: "prazo_entrega_dias";
                };
                readonly precoAtacado: { readonly column: "preco_atacado" };
                readonly produtoId: { readonly column: "produto_id" };
                readonly quantidadeMinima: {
                  readonly column: "quantidade_minima";
                };
              };
            };
          };
          readonly Produtos: {
            readonly fields: {
              readonly criadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamptz-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly descricao: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/text@1";
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly imagemUrl: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/text@1";
                };
              };
              readonly nome: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly preco: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly quantidade: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly setor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
            };
            readonly relations: {
              readonly pedidoItens: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "PedidoItens";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["produtoId"];
                };
              };
              readonly produtoFornecedores: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "ProdutoFornecedores";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["produtoId"];
                };
              };
              readonly solicitacoesCompras: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "SolicitacoesCompras";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["produtoId"];
                };
              };
              readonly vendasRealizadas: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "VendasRealizadas";
                };
                readonly cardinality: "1:N";
                readonly on: {
                  readonly localFields: readonly ["id"];
                  readonly targetFields: readonly ["produtoId"];
                };
              };
            };
            readonly storage: {
              readonly table: "produtos";
              readonly namespaceId: "public";
              readonly fields: {
                readonly criadoEm: { readonly column: "criado_em" };
                readonly descricao: { readonly column: "descricao" };
                readonly id: { readonly column: "id" };
                readonly imagemUrl: { readonly column: "imagem_url" };
                readonly nome: { readonly column: "nome" };
                readonly preco: { readonly column: "preco" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly setor: { readonly column: "setor" };
              };
            };
          };
          readonly SolicitacoesCompras: {
            readonly fields: {
              readonly criadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly empresa: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly fornecedorId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly precoAtacado: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly produtoId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly produtoNome: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly quantidade: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly solicitadoPor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly status: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly valorTotal: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
            };
            readonly relations: {
              readonly fornecedor: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Fornecedores";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["fornecedorId"];
                  readonly targetFields: readonly ["id"];
                };
              };
              readonly produto: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Produtos";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["produtoId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "solicitacoes_compras";
              readonly namespaceId: "public";
              readonly fields: {
                readonly criadoEm: { readonly column: "criado_em" };
                readonly empresa: { readonly column: "empresa" };
                readonly fornecedorId: { readonly column: "fornecedor_id" };
                readonly id: { readonly column: "id" };
                readonly precoAtacado: { readonly column: "preco_atacado" };
                readonly produtoId: { readonly column: "produto_id" };
                readonly produtoNome: { readonly column: "produto_nome" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly solicitadoPor: { readonly column: "solicitado_por" };
                readonly status: { readonly column: "status" };
                readonly valorTotal: { readonly column: "valor_total" };
              };
            };
          };
          readonly Usuarios: {
            readonly fields: {
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly senha: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly tipo: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 20 };
                };
              };
              readonly usuario: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 50 };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "usuarios";
              readonly namespaceId: "public";
              readonly fields: {
                readonly id: { readonly column: "id" };
                readonly senha: { readonly column: "senha" };
                readonly tipo: { readonly column: "tipo" };
                readonly usuario: { readonly column: "usuario" };
              };
            };
          };
          readonly Vendas: {
            readonly fields: {
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly item: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly preco: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly quantidade: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly setor: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 50 };
                };
              };
            };
            readonly relations: Record<string, never>;
            readonly storage: {
              readonly table: "vendas";
              readonly namespaceId: "public";
              readonly fields: {
                readonly id: { readonly column: "id" };
                readonly item: { readonly column: "item" };
                readonly preco: { readonly column: "preco" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly setor: { readonly column: "setor" };
              };
            };
          };
          readonly VendasRealizadas: {
            readonly fields: {
              readonly criadoEm: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/timestamp-date@1";
                  readonly typeParams: { readonly precision: 6 };
                };
              };
              readonly id: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly produtoId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly produtoNome: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "sql/varchar@1";
                  readonly typeParams: { readonly length: 100 };
                };
              };
              readonly quantidade: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly valorTotal: {
                readonly nullable: false;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/numeric-bignumber@1";
                  readonly typeParams: {
                    readonly precision: 10;
                    readonly scale: 2;
                  };
                };
              };
              readonly vendedorId: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/int4@1";
                };
              };
              readonly vendedorNome: {
                readonly nullable: true;
                readonly type: {
                  readonly kind: "scalar";
                  readonly codecId: "pg/text@1";
                };
              };
            };
            readonly relations: {
              readonly produto: {
                readonly to: {
                  readonly namespace: "public" & NamespaceId;
                  readonly model: "Produtos";
                };
                readonly cardinality: "N:1";
                readonly nullable: true;
                readonly on: {
                  readonly localFields: readonly ["produtoId"];
                  readonly targetFields: readonly ["id"];
                };
              };
            };
            readonly storage: {
              readonly table: "vendas_realizadas";
              readonly namespaceId: "public";
              readonly fields: {
                readonly criadoEm: { readonly column: "criado_em" };
                readonly id: { readonly column: "id" };
                readonly produtoId: { readonly column: "produto_id" };
                readonly produtoNome: { readonly column: "produto_nome" };
                readonly quantidade: { readonly column: "quantidade" };
                readonly valorTotal: { readonly column: "valor_total" };
                readonly vendedorId: { readonly column: "vendedor_id" };
                readonly vendedorNome: { readonly column: "vendedor_nome" };
              };
            };
          };
        };
      };
    };
  };
  readonly requiredCapabilities: readonly (
    | "conn.interactiveTransactions"
    | "db.checkConstraint"
    | "db.defaultInInsert"
    | "db.distinctOn"
    | "db.forKeyShare"
    | "db.forNoKeyUpdate"
    | "db.forShare"
    | "db.forUpdate"
    | "db.insertOnConflictSkip"
    | "db.insertOnConflictTarget"
    | "db.insertOnConflictWithoutTarget"
    | "db.jsonAgg"
    | "db.jsonAggWithoutTruncation"
    | "db.lateral"
    | "db.lockNowait"
    | "db.lockOf"
    | "db.lockSkipLocked"
    | "db.outerReferencesInDerivedTables"
    | "db.returning"
    | "db.scalarList"
  )[];
  readonly extensions: {};
  readonly meta: {};
  readonly profileHash: ProfileHash;
};

export type Contract = ContractWithTypeMaps<ContractBase, TypeMaps>;

export type Namespaces = Contract["storage"]["namespaces"];
