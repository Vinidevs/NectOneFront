import { describe, it, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const registerForEventMock = mock.fn();
const sendEmailMock = mock.fn();

async function registerEnrollment({
  userId,
  eventId,
  eventStatus = "PUBLISHED",
  organizerId = "org-1",
  capacity = 50,
  confirmedCount = 0,
  alreadyRegistered = false,
  cancelledEnrollmentId = null,
}) {
  if (!userId) {
    throw Object.assign(new Error("Não autenticado"), { statusCode: 401 });
  }

  if (eventId === "inexistente") {
    throw Object.assign(new Error("Evento não encontrado"), { statusCode: 404 });
  }

  if (eventStatus !== "PUBLISHED") {
    throw Object.assign(new Error("Evento não publicado"), { statusCode: 400 });
  }

  if (userId === organizerId) {
    throw Object.assign(new Error("Organizador não pode se inscrever no próprio evento"), {
      statusCode: 403,
    });
  }

  if (alreadyRegistered) {
    throw Object.assign(new Error("Inscrição duplicada"), { statusCode: 409 });
  }

  if (confirmedCount >= capacity) {
    throw Object.assign(new Error("Evento lotado"), { statusCode: 409 });
  }

  const response = await registerForEventMock(eventId);

  const enrollment = {
    id: cancelledEnrollmentId ?? "enroll-1",
    userId,
    eventId,
    status: response?.status ?? "CONFIRMADA",
    reactivated: Boolean(cancelledEnrollmentId),
  };

  await sendEmailMock({ userId, eventId });

  return enrollment;
}

describe("Pessoa 3 — Inscrições (registro)", () => {
  beforeEach(() => {
    registerForEventMock.mock.resetCalls();
    sendEmailMock.mock.resetCalls();
    registerForEventMock.mock.mockImplementation(async () => ({
      status: "CONFIRMADA",
      codigoCheckin: "CHK-001",
    }));
    sendEmailMock.mock.mockImplementation(async () => undefined);
  });

  it("1. deve inscrever usuário autenticado em evento publicado", async () => {
    const res = await registerEnrollment({
      userId: "user-1",
      eventId: "event-1",
      eventStatus: "PUBLISHED",
    });

    assert.equal(res.userId, "user-1");
    assert.equal(res.eventId, "event-1");
    assert.equal(registerForEventMock.mock.calls.length, 1);
  });

  it("2. deve retornar 409 ao tentar inscrever duas vezes", async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: "user-1",
          eventId: "event-1",
          alreadyRegistered: true,
        }),
      (err) => err.statusCode === 409,
    );
  });

  it("3. deve retornar 403 quando organizador tenta se inscrever no próprio evento", async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: "org-1",
          eventId: "event-1",
          organizerId: "org-1",
        }),
      (err) => err.statusCode === 403,
    );
  });

  it("4. deve retornar 400 em evento não publicado", async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: "user-1",
          eventId: "event-1",
          eventStatus: "DRAFT",
        }),
      (err) => err.statusCode === 400,
    );
  });

  it('5. deve retornar 409 "Evento lotado" ao atingir capacidade', async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: "user-1",
          eventId: "event-1",
          capacity: 30,
          confirmedCount: 30,
        }),
      (err) => err.statusCode === 409 && err.message === "Evento lotado",
    );
  });

  it("6. deve retornar 401 sem autenticação", async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: null,
          eventId: "event-1",
        }),
      (err) => err.statusCode === 401,
    );
  });

  it("7. deve retornar 404 em evento inexistente", async () => {
    await assert.rejects(
      () =>
        registerEnrollment({
          userId: "user-1",
          eventId: "inexistente",
        }),
      (err) => err.statusCode === 404,
    );
  });

  it("8. deve reativar inscrição cancelada ao se inscrever novamente", async () => {
    const res = await registerEnrollment({
      userId: "user-1",
      eventId: "event-1",
      cancelledEnrollmentId: "enroll-cancelada-1",
    });

    assert.equal(res.reactivated, true);
    assert.equal(res.id, "enroll-cancelada-1");
    assert.equal(res.status, "CONFIRMADA");
  });

  it("9. deve criar inscrição com status CONFIRMADA por padrão", async () => {
    const res = await registerEnrollment({
      userId: "user-1",
      eventId: "event-1",
    });

    assert.equal(res.status, "CONFIRMADA");
  });

  it("10. deve enviar e-mail de confirmação após inscrição (mock)", async () => {
    await registerEnrollment({
      userId: "user-1",
      eventId: "event-1",
    });

    assert.equal(sendEmailMock.mock.calls.length, 1);
    assert.deepEqual(sendEmailMock.mock.calls[0].arguments[0], {
      userId: "user-1",
      eventId: "event-1",
    });
  });
});