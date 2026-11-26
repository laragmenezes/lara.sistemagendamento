import React, { useCallback, useEffect, useState } from "react";
import AppointmentForm from "./components/AppointmentForm.jsx";
import AppointmentList from "./components/AppointmentList.jsx";
import AuthForm from "./components/AuthForm.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error("Não foi possível conectar à API. Verifique se o backend está em execução.");
  }

  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(data?.message || "A solicitação não foi concluída.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("agenda-user") || "null");
  } catch {
    return null;
  }
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("agenda-token"));
  const [user, setUser] = useState(readStoredUser);
  const [appointments, setAppointments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const signOut = useCallback((notice = "") => {
    localStorage.removeItem("agenda-token");
    localStorage.removeItem("agenda-user");
    setToken(null);
    setUser(null);
    setAppointments([]);
    setEditing(null);
    setMessage(notice);
    setError("");
  }, []);

  const loadAppointments = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await apiRequest("/appointments", { token });
      setAppointments(data.appointments);
      setError("");
    } catch (requestError) {
      if (requestError.status === 401) {
        signOut("Sua sessão expirou. Entre novamente.");
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoadingList(false);
    }
  }, [signOut, token]);

  useEffect(() => {
    if (token) loadAppointments();
  }, [loadAppointments, token]);

  async function handleLogin(credentials) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials)
      });
      localStorage.setItem("agenda-token", data.token);
      localStorage.setItem("agenda-user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRegister(details) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(details)
      });
      setMessage("Conta criada com sucesso. Agora faça login.");
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAppointment(values) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const path = editing ? `/appointments/${editing.id}` : "/appointments";
      const data = await apiRequest(path, {
        method: editing ? "PUT" : "POST",
        token,
        body: JSON.stringify(values)
      });
      setAppointments((current) => editing
        ? current.map((item) => item.id === editing.id ? data.appointment : item)
        : [...current, data.appointment].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)));
      setEditing(null);
      setMessage(editing ? "Agendamento atualizado." : "Agendamento criado.");
    } catch (requestError) {
      if (requestError.status === 401) {
        signOut("Sua sessão expirou. Entre novamente.");
      } else {
        setError(requestError.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAppointment(appointment) {
    if (!window.confirm(`Excluir o agendamento "${appointment.title}"?`)) return;
    setDeletingId(appointment.id);
    setError("");
    setMessage("");
    try {
      await apiRequest(`/appointments/${appointment.id}`, { method: "DELETE", token });
      setAppointments((current) => current.filter((item) => item.id !== appointment.id));
      if (editing?.id === appointment.id) setEditing(null);
      setMessage("Agendamento excluído.");
    } catch (requestError) {
      if (requestError.status === 401) {
        signOut("Sua sessão expirou. Entre novamente.");
      } else {
        setError(requestError.message);
      }
    } finally {
      setDeletingId(null);
    }
  }

  if (!token) {
    return (
      <AuthForm
        onLogin={handleLogin}
        onRegister={handleRegister}
        busy={saving}
        message={message}
        error={error}
      />
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Agenda Clara, início">
          <span className="brand-mark">a.</span>
          <span>agenda clara</span>
        </a>
        <div className="user-menu">
          <span className="welcome">Olá, {user?.name || "pessoa"}</span>
          <button className="button button-secondary button-small" onClick={() => signOut()} type="button">
            Sair
          </button>
        </div>
      </header>

      <section className="page-intro">
        <p className="eyebrow">SEU TEMPO, BEM CUIDADO</p>
        <h1>Planeje com leveza.</h1>
        <p>Reúna seus compromissos em um só lugar e mantenha sua rotina em dia.</p>
      </section>

      {(message || error) && (
        <div className={`notice page-notice ${error ? "notice-error" : "notice-success"}`} role="status">
          <span>{error || message}</span>
          <button aria-label="Fechar mensagem" className="notice-close" onClick={() => { setError(""); setMessage(""); }} type="button">×</button>
        </div>
      )}

      <div className="dashboard-grid">
        <AppointmentForm
          appointment={editing}
          onSubmit={handleSaveAppointment}
          onCancel={() => setEditing(null)}
          busy={saving}
        />
        <div className="list-column">
          {loadingList ? (
            <section className="panel loading-state" role="status">Carregando seus agendamentos...</section>
          ) : (
            <AppointmentList
              appointments={appointments}
              onEdit={(appointment) => { setEditing(appointment); setMessage(""); setError(""); }}
              onDelete={handleDeleteAppointment}
              deletingId={deletingId}
            />
          )}
        </div>
      </div>
      <footer className="footer-note">Seus dados ficam salvos com segurança para quando você voltar.</footer>
    </main>
  );
}
