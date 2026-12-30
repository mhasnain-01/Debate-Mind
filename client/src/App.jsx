import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Debate from './pages/Debate.jsx';
import Result from './pages/Result.jsx';
import History from './pages/History.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/debate/:id" element={<Debate />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/history" element={<History />} />
          <Route path="*" element={<p>Page not found. <Link className="underline" to="/">Go home</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
