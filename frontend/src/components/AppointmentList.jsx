import React from "react";

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short"
  }).format(new Date(value));
}

export default function AppointmentList({ appointments, onEdit, onDelete, deletingId }) {
  if (appointments.length === 0) {
    return (
      <section className="panel empty-state">
        <span className="empty-icon" aria-hidden="true">✳</span>
        <h2>Sua agenda está livre</h2>
        <p>Adicione um compromisso no formulário para começar.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-heading list-heading">
        <div>
          <p className="eyebrow">SEUS COMPROMISSOS</p>
          <h2>Agenda</h2>
        </div>
        <span className="count-badge">{appointments.length}</span>
      </div>
      <ul className="appointment-list">
        {appointments.map((appointment) => (
          <li className="appointment-item" key={appointment.id}>
            <div className="appointment-content">
              <p className="appointment-date">{formatDate(appointment.scheduledAt)}</p>
              <h3>{appointment.title}</h3>
              {appointment.description && <p className="appointment-description">{appointment.description}</p>}
            </div>
            <div className="item-actions">
              <button className="button button-small button-secondary" onClick={() => onEdit(appointment)} type="button">
                Editar
              </button>
              <button
                className="button button-small button-danger"
                disabled={deletingId === appointment.id}
                onClick={() => onDelete(appointment)}
                type="button"
              >
                {deletingId === appointment.id ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
