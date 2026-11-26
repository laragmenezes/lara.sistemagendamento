import React, { useEffect, useState } from "react";

function toLocalInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function AppointmentForm({ appointment, onSubmit, onCancel, busy }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  useEffect(() => {
    setTitle(appointment?.title || "");
    setDescription(appointment?.description || "");
    setScheduledAt(toLocalInputValue(appointment?.scheduledAt));
  }, [appointment]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      scheduledAt: new Date(scheduledAt).toISOString()
    });
    if (!appointment) {
      setTitle("");
      setDescription("");
      setScheduledAt("");
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">{appointment ? "ATUALIZAÇÃO" : "NOVO COMPROMISSO"}</p>
          <h2>{appointment ? "Editar agendamento" : "Agendar compromisso"}</h2>
        </div>
      </div>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Título
          <input
            autoFocus={Boolean(appointment)}
            maxLength="120"
            minLength="2"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Consulta de rotina"
          />
        </label>
        <label>
          Data e horário
          <input
            type="datetime-local"
            required
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
          />
        </label>
        <label>
          Descrição <span className="optional">(opcional)</span>
          <textarea
            maxLength="500"
            rows="4"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Adicione detalhes importantes"
          />
        </label>
        <div className="form-actions">
          {appointment && (
            <button className="button button-secondary" disabled={busy} onClick={onCancel} type="button">
              Cancelar
            </button>
          )}
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? "Salvando..." : appointment ? "Salvar alterações" : "Adicionar à agenda"}
          </button>
        </div>
      </form>
    </section>
  );
}
