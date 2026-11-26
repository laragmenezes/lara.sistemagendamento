process.env.DB_STORAGE = ":memory:";
process.env.JWT_SECRET = "chave-de-teste-com-tamanho-suficiente-123456";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_ORIGIN = "http://localhost:5173,http://127.0.0.1:5173";

const { before, after, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");
const { sequelize, User, Appointment } = require("../src/models");

let token;

before(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await Appointment.destroy({ where: {}, truncate: true });
  await User.destroy({ where: {}, truncate: true });
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Pessoa Teste", email: "teste@example.com", password: "senha-segura-123" })
    .expect(201);
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "teste@example.com", password: "senha-segura-123" })
    .expect(200);
  token = response.body.token;
});

after(async () => {
  await sequelize.close();
});

test("allows the configured frontend origins through CORS", async () => {
  const response = await request(app)
    .options("/api/auth/login")
    .set("Origin", "http://127.0.0.1:5173")
    .set("Access-Control-Request-Method", "POST")
    .set("Access-Control-Request-Headers", "content-type")
    .expect(204);
  assert.equal(response.headers["access-control-allow-origin"], "http://127.0.0.1:5173");

  const untrustedResponse = await request(app)
    .get("/api/health")
    .set("Origin", "http://untrusted.example")
    .expect(200);
  assert.equal(untrustedResponse.headers["access-control-allow-origin"], undefined);
});

test("rejeita cadastro com dados inválidos e e-mail duplicado", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "A", email: "invalido", password: "curta" })
    .expect(400);

  await request(app)
    .post("/api/auth/register")
    .send({ name: "Pessoa Teste", email: "teste@example.com", password: "senha-segura-123" })
    .expect(409);
});

test("rejeita credenciais incorretas e protege o CRUD contra token ausente", async () => {
  await request(app)
    .post("/api/auth/login")
    .send({ email: "teste@example.com", password: "senha-errada" })
    .expect(401);

  await request(app).get("/api/appointments").expect(401);
});

test("executa o CRUD de agendamentos persistidos", async () => {
  const created = await request(app)
    .post("/api/appointments")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Consulta inicial",
      description: "Avaliação",
      scheduledAt: "2030-05-10T14:00:00.000Z"
    })
    .expect(201);

  const id = created.body.appointment.id;
  assert.equal(created.body.appointment.title, "Consulta inicial");

  await request(app)
    .get(`/api/appointments/${id}`)
    .set("Authorization", `Bearer ${token}`)
    .expect(200);

  const list = await request(app)
    .get("/api/appointments")
    .set("Authorization", `Bearer ${token}`)
    .expect(200);
  assert.equal(list.body.appointments.length, 1);

  await request(app)
    .put(`/api/appointments/${id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Consulta atualizada",
      description: "",
      scheduledAt: "2030-05-11T15:00:00.000Z"
    })
    .expect(200);

  await request(app)
    .delete(`/api/appointments/${id}`)
    .set("Authorization", `Bearer ${token}`)
    .expect(204);

  const emptyList = await request(app)
    .get("/api/appointments")
    .set("Authorization", `Bearer ${token}`)
    .expect(200);
  assert.equal(emptyList.body.appointments.length, 0);
});

test("valida agendamentos e não expõe registros de outros usuários", async () => {
  await request(app)
    .post("/api/appointments")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "x", scheduledAt: "data-invalida" })
    .expect(400);

  const otherUser = await request(app)
    .post("/api/auth/register")
    .send({ name: "Outra Pessoa", email: "outra@example.com", password: "senha-segura-123" })
    .expect(201);
  assert.ok(otherUser.body.user.id);

  const created = await request(app)
    .post("/api/appointments")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Consulta privada", scheduledAt: "2030-05-10T14:00:00.000Z" })
    .expect(201);

  const otherToken = (await request(app)
    .post("/api/auth/login")
    .send({ email: "outra@example.com", password: "senha-segura-123" })).body.token;

  await request(app)
    .get(`/api/appointments/${created.body.appointment.id}`)
    .set("Authorization", `Bearer ${otherToken}`)
    .expect(404);
});
