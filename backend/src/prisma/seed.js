require("dotenv").config();

const { db } = require("./db.ts");
const { BigNumber } = require("@prisma/orm-postgres/runtime");

const decimal = (value) => new BigNumber(String(value));

async function ensure(model, where, data) {
  const existing = await model.where(where).first();
  return existing || model.create(data);
}

async function seed(client) {
  const products = [
    ["Tecpix", 299.9, "Camera mais vendida do mercado!"],
    ["Caneta", 2.99, "Caneta esferografica"],
    ["Mouse gamer", 699.5, "Mouse gamer ergonomico"],
    ["SSD SATA 3 2TB", 2999.99, "SSD elite"],
    ["Teclado gamer", 150, "Teclado mecanico gamer"],
  ];
  for (const [nome, preco, descricao] of products) {
    await ensure(
      client.Produtos,
      { nome },
      {
        nome,
        preco: decimal(preco),
        quantidade: 50,
        descricao,
        setor: "vendas",
      },
    );
  }

  for (const [usuario, tipo] of [
    ["admin", "admin"],
    ["compras", "compras"],
    ["fornecimentos", "fornecimentos"],
    ["vendas", "vendas"],
    ["marketing", "marketing"],
    ["coordenador", "coordenador"],
    ["cliente", "cliente"],
  ]) {
    await ensure(
      client.Usuarios,
      { usuario },
      { usuario, senha: "1234", tipo },
    );
  }

  await ensure(client.MetaVendas, { id: 1 }, { id: 1, valor: decimal(10000) });

  const suppliers = [
    ["Atacadão Manaus", "(92) 99999-0001", "Distrito Industrial"],
    ["Distribuidora Amazonas", "(92) 99999-0002", "Centro"],
    ["Bemol", "(92) 99999-0003", "Centro"],
  ];
  for (const [nome, telefone, bairro] of suppliers) {
    const existing = await client.Fornecedores.where({ nome }).first();
    if (!existing) {
      await client.Fornecedores.create({
        nome,
        telefone,
        bairro,
        cidade: "Manaus",
        estado: "AM",
      });
    }
  }

  const links = [
    ["Tecpix", "Atacadão Manaus", 50, 50],
    ["Caneta", "Distribuidora Amazonas", 0.99, 50],
    ["Mouse gamer", "Bemol", 200, 50],
    ["SSD SATA 3 2TB", "Bemol", 1000, 10],
  ];
  for (const [productName, supplierName, price, minimum] of links) {
    const product = await client.Produtos.where({ nome: productName }).first();
    const supplier = await client.Fornecedores.where({
      nome: supplierName,
    }).first();
    if (!product || !supplier)
      throw new Error(
        `Seed relation is missing: ${productName}/${supplierName}`,
      );
    const existing = await client.ProdutoFornecedores.where({
      produtoId: product.id,
      fornecedorId: supplier.id,
    }).first();
    if (!existing) {
      await client.ProdutoFornecedores.create({
        produtoId: product.id,
        fornecedorId: supplier.id,
        precoAtacado: decimal(price),
        quantidadeMinima: minimum,
        prazoEntregaDias: 180,
      });
    }
  }
}

db.transaction((tx) => seed(tx.orm.public))
  .then(() => console.log("Seed Prisma concluído"))
  .catch((error) => {
    console.error("Erro ao executar seed Prisma:", error);
    process.exitCode = 1;
  })
  .finally(() => db.close());
