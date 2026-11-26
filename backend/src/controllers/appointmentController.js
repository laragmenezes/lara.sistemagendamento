const { Appointment } = require("../models");

function validateAppointment(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const scheduledAt = typeof body.scheduledAt === "string" ? new Date(body.scheduledAt) : null;

  if (title.length < 2 || title.length > 120) {
    return { error: "O título deve ter entre 2 e 120 caracteres." };
  }
  if (description.length > 500) {
    return { error: "A descrição deve ter no máximo 500 caracteres." };
  }
  if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) {
    return { error: "Informe uma data e horário válidos." };
  }

  return { values: { title, description: description || null, scheduledAt } };
}

async function list(req, res, next) {
  try {
    const appointments = await Appointment.findAll({
      where: { userId: req.user.id },
      order: [["scheduledAt", "ASC"]]
    });
    return res.json({ appointments });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }
    return res.json({ appointment });
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  const result = validateAppointment(req.body);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  try {
    const appointment = await Appointment.create({
      ...result.values,
      userId: req.user.id
    });
    return res.status(201).json({ appointment });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  const result = validateAppointment(req.body);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  try {
    const appointment = await Appointment.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }

    await appointment.update(result.values);
    return res.json({ appointment });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }

    await appointment.destroy();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, getById, create, update, remove };
