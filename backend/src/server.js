require("dotenv").config();

const app = require("./app");
const { sequelize } = require("./models");

const port = Number(process.env.PORT) || 3000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Configure JWT_SECRET com pelo menos 32 caracteres no arquivo .env.");
  }

  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(port, () => {
    console.log(`API disponível em http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Não foi possível iniciar a API:", error);
  process.exitCode = 1;
});
