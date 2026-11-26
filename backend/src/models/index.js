const sequelize = require("../config/database");
const User = require("./User");
const Appointment = require("./Appointment");

User.hasMany(Appointment, {
  as: "appointments",
  foreignKey: { name: "userId", allowNull: false },
  onDelete: "CASCADE"
});
Appointment.belongsTo(User, {
  as: "user",
  foreignKey: { name: "userId", allowNull: false }
});

module.exports = { sequelize, User, Appointment };
