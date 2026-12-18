const produtosRouter = require('./routes/produtos')
function registrarRotasPrisma(app) {
  app.use('/prisma/produtos', produtosRouter)
}
module.exports = registrarRotasPrisma
