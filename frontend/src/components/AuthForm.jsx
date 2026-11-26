import React, { useState } from "react";

export default function AuthForm({ onLogin, onRegister, busy, message, error }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const credentials = { email, password };
    if (mode === "register") {
      const registered = await onRegister({ ...credentials, name });
      if (registered) {
        setMode("login");
        setPassword("");
      }
      return;
    }
    await onLogin(credentials);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">AGENDA CLARA</p>
        <h1>{mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}</h1>
        <p className="muted">
          {mode === "login"
            ? "Entre para organizar seus próximos compromissos."
            : "Cadastre-se para começar a organizar seus agendamentos."}
        </p>

        {(message || error) && (
          <div className={`notice ${error ? "notice-error" : "notice-success"}`} role="status">
            {error || message}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Nome
              <input
                autoComplete="name"
                minLength="2"
                maxLength="100"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seu nome"
              />
            </label>
          )}
          <label>
            E-mail
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@exemplo.com"
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength="8"
              maxLength="72"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo de 8 caracteres"
            />
          </label>
          <button className="button button-primary button-wide" disabled={busy} type="submit">
            {busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? "Ainda não tem uma conta?" : "Já tem uma conta?"}{" "}
          <button
            className="text-button"
            disabled={busy}
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            type="button"
          >
            {mode === "login" ? "Cadastre-se" : "Faça login"}
          </button>
        </p>
      </section>
    </main>
  );
}
