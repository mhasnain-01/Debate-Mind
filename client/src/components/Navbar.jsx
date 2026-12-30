import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api } from '../api.js';

const linkStyle = ({ isActive }) => (isActive ? 'font-semibold text-accent' : 'hover:text-accent');

export default function Navbar() {
  const [providers, setProviders] = useState(null);

  useEffect(() => {
    api.status().then((s) => setProviders(s.providers)).catch(() => {});
  }, []);

  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4">
        <Link to="/" className="font-display text-2xl font-bold">Debate<span className="text-accent">Mind</span></Link>
        {providers && (
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
            {providers.length ? `AI: ${providers[0]}` : 'Demo mode'}
          </span>
        )}
        <div className="ml-auto flex gap-5 text-sm">
          <NavLink to="/" end className={linkStyle}>New debate</NavLink>
          <NavLink to="/history" className={linkStyle}>History</NavLink>
        </div>
      </nav>
    </header>
  );
}
