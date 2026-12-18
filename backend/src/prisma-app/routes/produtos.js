const express = require('express')
const { db } = require('../../prisma/db.ts')
const router = express.Router()
router.get('/', async (req, res) => {
  try {
    const produtos = await db.orm.public.Produtos.all()
    res.json(produtos.map((p) => ({
      id: p.id,
      nome: p.nome,
      preco: Number(p.preco.toString()),
      quantidade: p.quantidade,
      descricao: p.descricao,
      imagem_url: p.imagemUrl,
      setor: p.setor,
    })))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao buscar produtos' })
  }
})
module.exports = router
