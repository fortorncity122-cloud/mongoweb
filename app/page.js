"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const username = process.env.NEXT_PUBLIC_LOGIN_USERNAME || "admin";
const password = process.env.NEXT_PUBLIC_LOGIN_PASSWORD || "admin";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("isAuth") === "true") {
      router.replace("/search");
    }
  }, [router]);

  function handleSubmit(event) {
    event.preventDefault();

    if (form.username === username && form.password === password) {
      localStorage.setItem("isAuth", "true");
      router.push("/search");
      return;
    }

    setError(true);
  }

  return (
    <main className="login-body">
      <section className="login-container card">
        <div className="login-title">
          <h1>Trademark Data Search</h1>
          <p className="version">Version 6.1</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter username"
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit">Login</button>
          {error ? <p className="error">Invalid username or password.</p> : null}
        </form>
      </section>
    </main>
  );
}
