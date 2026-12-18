const registrarRotasPrisma = require("./routes");

const sessoes = new Map();
const duracaoSessaoMs = 8 * 60 * 60 * 1000;

function criarSessao(tipo, id, setores) {
  const agora = Date.now();
  for (const [token, sessao] of sessoes) {
    if (sessao.expiraEm <= agora) sessoes.delete(token);
  }
  const token = require("node:crypto").randomBytes(32).toString("hex");
  sessoes.set(token, {
    tipo,
    id: id ?? null,
    setores: Array.isArray(setores) ? setores : [],
    expiraEm: agora + duracaoSessaoMs,
  });
  return token;
}

function obterSessao(req) {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  const session = sessoes.get(token);
  if (!session || session.expiraEm <= Date.now()) {
    sessoes.delete(token);
    return null;
  }
  return session;
}

function registrarRotas(app) {
  app.use((req, _res, next) => {
    req.session = obterSessao(req);
    req.createSession = criarSessao;
    req.removeSession = () => {
      const authorization = req.get("authorization") || "";
      const [scheme, token] = authorization.split(" ");
      if (scheme === "Bearer" && token) sessoes.delete(token);
    };
    next();
  });
  app.use("/", registrarRotasPrisma);
}

module.exports = registrarRotas;
