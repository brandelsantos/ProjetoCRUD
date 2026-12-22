require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { db } = require("./src/prisma/db.ts");
const registrarRotasPrisma = require("./src/prisma-app");

const app = express();
app.use(cors());
app.use(express.json());
registrarRotasPrisma(app);

app.use((error, _req, res, next) => {
  console.error("Erro no backend Prisma:", error);
  if (res.headersSent) return next(error);
  res.status(500).json({ erro: "Erro interno no backend" });
});

const port = process.env.PORT || 3001;
const server = app.listen(port, () => {
  console.log(`Backend Prisma rodando em http://localhost:${port}`);
});

async function shutdown(signal) {
  console.log(`Recebido ${signal}; encerrando backend Prisma.`);
  server.close(async (error) => {
    if (error) {
      console.error("Erro ao encerrar o servidor:", error);
      process.exitCode = 1;
    }
    try {
      await db.close();
    } catch (closeError) {
      console.error("Erro ao encerrar conexão Prisma:", closeError);
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
