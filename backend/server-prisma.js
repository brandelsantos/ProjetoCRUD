const express = require("express");
const cors = require("cors");
const registrarRotasPrisma = require("./src/prisma-app");

const app = express();
app.use(cors());
app.use(express.json());

registrarRotasPrisma(app);

app.listen(3002, () => {
  console.log("Servidor Prisma rodando em http://localhost:3002");
});
