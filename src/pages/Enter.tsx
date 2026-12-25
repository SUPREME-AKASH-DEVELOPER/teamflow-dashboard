import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { enter } from "../store";
import { Logo } from "../App";

/** Log in or sign up. Only used when the board is connected to a server. */
export default function Enter({ mode }: { mode: "login" | "signup" }) {
  const go = useNavigate();
  const [f, set] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const up = mode === "signup";
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (up && !f.name.trim()) return setError("Type your name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError("Type a full email address.");
    if (f.password.length < 6) return setError("The password needs at least 6 characters.");
    setBusy(true);
    try { await enter(mode, f); go("/app"); } catch (x) { setError((x as Error).message); setBusy(false); }
  };
  const field = (k: keyof typeof f, label: string, type: string, auto: string) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} type={type} autoComplete={auto} value={f[k]} onChange={(e) => { set({ ...f, [k]: e.target.value }); setError(""); }} className="field" /></div>
  );
  return (
    <main className="paper p-table grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Logo />
        <div className="paper p-beige on-paper lift relative mt-5 rounded-[3px] p-6 sm:p-9">
          <span aria-hidden="true" className="tape paper p-pink -top-4 left-1/2 -translate-x-1/2 -rotate-3" />
          <h1 className="text-4xl">{up ? "Create an account" : "Log in"}</h1>
          <form onSubmit={send} noValidate className="mt-6 grid gap-5">
            {up && field("name", "Name", "text", "name")}
            {field("email", "Email", "email", "email")}
            {field("password", "Password", "password", up ? "new-password" : "current-password")}
            {error && <p role="alert" className="font-semibold text-[#8f1c48]">{error}</p>}
            <button className="btn" disabled={busy}>{busy ? "One moment…" : up ? "Create account" : "Log in"}</button>
          </form>
          <Link to={up ? "/login" : "/signup"} className="link mt-4">{up ? "I already have an account" : "Create an account"}</Link>
        </div>
      </div>
    </main>
  );
}
