#!/usr/bin/env -S node
import type { Contract as End } from "../../snapshots/de9c2c940b5cfe7a9402ada829029e6d589417b9b3ea46627b262f10cb207c3a/contract";
import endContract from "../../snapshots/de9c2c940b5cfe7a9402ada829029e6d589417b9b3ea46627b262f10cb207c3a/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from "@prisma/orm-postgres/migration";

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: "public" }),
      this.createTable({
        schema: "public",
        table: "acessos_perfil",
        columns: [
          col("criado_em", "timestamp(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamp-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("perfil_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("perfil_nome", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("quem_viu_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("quem_viu_nome", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "acessos_perfil_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "compras",
        columns: [
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("item", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("preco", "numeric(10,2)", {
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("quantidade", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("setor", "character varying(50)", {
            default: lit("compras"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "compras_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "fornecedores",
        columns: [
          col("bairro", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("cep", "character varying(9)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 9 } },
          }),
          col("cidade", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("cnpj", "character varying(20)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("email", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("endereco", "character varying(255)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 255 } },
          }),
          col("estado", "character(2)", {
            codecRef: { codecId: "sql/char@1", typeParams: { length: 2 } },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("nome", "character varying(150)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 150 } },
          }),
          col("telefone", "character varying(30)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 30 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "fornecedores_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "leads",
        columns: [
          col("criado_em", "timestamp(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamp-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("nome", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("precisa", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("whatsapp", "character varying(20)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "leads_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "marketing",
        columns: [
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("item", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("preco", "numeric(10,2)", {
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("quantidade", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("setor", "character varying(50)", {
            default: lit("marketing"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "marketing_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "meta_vendas",
        columns: [
          col("atualizado_em", "timestamp(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamp-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("id", "int4", {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("valor", "numeric(10,2)", {
            notNull: true,
            default: lit("10000.00"),
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "meta_vendas_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "pedido_itens",
        columns: [
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("pedido_id", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("preco_unitario", "numeric(10,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("produto_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("produto_nome", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("quantidade", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("subtotal", "numeric(10,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [
          primaryKey(["id"], { name: "pedido_itens_pkey" }),
          checkExpression(
            "pedido_itens_quantidade_check",
            sql`(quantidade > 0)`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "pedidos",
        columns: [
          col("cliente_nome", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("criado_em", "timestamptz(6)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("pessoa_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("status", "character varying(20)", {
            notNull: true,
            default: lit("confirmado"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("valor_total", "numeric(10,2)", {
            notNull: true,
            default: lit("0.00"),
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "pedidos_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "perfil_usuario",
        columns: [
          col("bio", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("cargo", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("foto", "character varying(255)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 255 } },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("instagram", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("pessoa_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("whatsapp", "character varying(20)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "perfil_usuario_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "pessoas",
        columns: [
          col("email", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("idade", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("nome", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("senha", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("setor", "character varying(20)", {
            default: lit("admin"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("setores", "text[]", {
            default: lit(["admin"]),
            codecRef: { codecId: "pg/text@1", many: true },
          }),
          col("telefone", "character varying(20)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("usuario", "character varying(50)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "pessoas_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "produto_fornecedores",
        columns: [
          col("fornecedor_id", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("prazo_entrega_dias", "int4", {
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("preco_atacado", "numeric(10,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("produto_id", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("quantidade_minima", "int4", {
            default: lit(50),
            codecRef: { codecId: "pg/int4@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"], { name: "produto_fornecedores_pkey" }),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "produtos",
        columns: [
          col("criado_em", "timestamptz(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("descricao", "text", {
            default: lit(""),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("imagem_url", "text", {
            default: lit(""),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("nome", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("preco", "numeric(10,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("quantidade", "int4", {
            default: lit(0),
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("setor", "character varying(20)", {
            default: lit("vendas"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "produtos_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "solicitacoes_compras",
        columns: [
          col("criado_em", "timestamp(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamp-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("empresa", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("fornecedor_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("preco_atacado", "numeric(10,2)", {
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("produto_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("produto_nome", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("quantidade", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("solicitado_por", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("status", "character varying(20)", {
            default: lit("pendente"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("valor_total", "numeric(10,2)", {
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [
          primaryKey(["id"], { name: "solicitacoes_compras_pkey" }),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "usuarios",
        columns: [
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("senha", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("tipo", "character varying(20)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 20 } },
          }),
          col("usuario", "character varying(50)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "usuarios_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "vendas",
        columns: [
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("item", "character varying(100)", {
            notNull: true,
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("preco", "numeric(10,2)", {
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("quantidade", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("setor", "character varying(50)", {
            default: lit("vendas"),
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(["id"], { name: "vendas_pkey" })],
      }),
      this.createTable({
        schema: "public",
        table: "vendas_realizadas",
        columns: [
          col("criado_em", "timestamp(6)", {
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamp-date@1",
              typeParams: { precision: 6 },
            },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("produto_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("produto_nome", "character varying(100)", {
            codecRef: { codecId: "sql/varchar@1", typeParams: { length: 100 } },
          }),
          col("quantidade", "int4", {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("valor_total", "numeric(10,2)", {
            notNull: true,
            default: lit("0.00"),
            codecRef: {
              codecId: "pg/numeric-bignumber@1",
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col("vendedor_id", "int4", { codecRef: { codecId: "pg/int4@1" } }),
          col("vendedor_nome", "text", { codecRef: { codecId: "pg/text@1" } }),
        ],
        constraints: [primaryKey(["id"], { name: "vendas_realizadas_pkey" })],
      }),
      this.addUnique({
        schema: "public",
        table: "produto_fornecedores",
        constraint: "produto_fornecedores_produto_id_fornecedor_id_key",
        columns: ["produto_id", "fornecedor_id"],
      }),
      this.addUnique({
        schema: "public",
        table: "produtos",
        constraint: "produtos_nome_key",
        columns: ["nome"],
      }),
      this.addUnique({
        schema: "public",
        table: "usuarios",
        constraint: "usuarios_usuario_key",
        columns: ["usuario"],
      }),
      this.addForeignKey({
        schema: "public",
        table: "acessos_perfil",
        foreignKey: {
          name: "acessos_perfil_perfil_id_fkey",
          columns: ["perfil_id"],
          references: {
            schema: "public",
            table: "perfil_usuario",
            columns: ["id"],
          },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "acessos_perfil",
        foreignKey: {
          name: "acessos_perfil_quem_viu_id_fkey",
          columns: ["quem_viu_id"],
          references: { schema: "public", table: "pessoas", columns: ["id"] },
          onDelete: "setNull",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "pedido_itens",
        foreignKey: {
          name: "pedido_itens_pedido_id_fkey",
          columns: ["pedido_id"],
          references: { schema: "public", table: "pedidos", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "pedido_itens",
        foreignKey: {
          name: "pedido_itens_produto_id_fkey",
          columns: ["produto_id"],
          references: { schema: "public", table: "produtos", columns: ["id"] },
          onDelete: "setNull",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "pedidos",
        foreignKey: {
          name: "pedidos_pessoa_id_fkey",
          columns: ["pessoa_id"],
          references: { schema: "public", table: "pessoas", columns: ["id"] },
          onDelete: "setNull",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "perfil_usuario",
        foreignKey: {
          name: "perfil_usuario_pessoa_id_fkey",
          columns: ["pessoa_id"],
          references: { schema: "public", table: "pessoas", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "produto_fornecedores",
        foreignKey: {
          name: "produto_fornecedores_fornecedor_id_fkey",
          columns: ["fornecedor_id"],
          references: {
            schema: "public",
            table: "fornecedores",
            columns: ["id"],
          },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "produto_fornecedores",
        foreignKey: {
          name: "produto_fornecedores_produto_id_fkey",
          columns: ["produto_id"],
          references: { schema: "public", table: "produtos", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "solicitacoes_compras",
        foreignKey: {
          name: "solicitacoes_compras_fornecedor_id_fkey",
          columns: ["fornecedor_id"],
          references: {
            schema: "public",
            table: "fornecedores",
            columns: ["id"],
          },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "solicitacoes_compras",
        foreignKey: {
          name: "solicitacoes_compras_produto_id_fkey",
          columns: ["produto_id"],
          references: { schema: "public", table: "produtos", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "vendas_realizadas",
        foreignKey: {
          name: "vendas_realizadas_produto_id_fkey",
          columns: ["produto_id"],
          references: { schema: "public", table: "produtos", columns: ["id"] },
          onDelete: "setNull",
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
