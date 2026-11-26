const path = require("node:path");
const { Sequelize } = require("sequelize");

const storage = process.env.DB_STORAGE || path.resolve(__dirname, "../../data.sqlite");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage,
  logging: false
});

module.exports = sequelize;
