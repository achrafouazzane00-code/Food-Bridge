import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AppFooter from '../components/AppFooter';
import { decodeJwtPayload, setAuthToken } from '../api/authToken';

const redirectByRole = (role) => {
  if (role === 'ADMINISTRATEUR') return '/admin';
  if (role === 'ASSOCIATION') return '/association-dashboard';
  if (role === 'LIVREUR') return '/livreur';
  if (role === 'BENEFICIAIRE') return '/beneficiaire';
  return '/dashboard';
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0a0f1e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(29,158,117,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,220,180,${p.alpha})`;
        ctx.fill();
      });

      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 80) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(29,158,117,${0.12 * (1 - d / 80)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:8085/auth/login', { email, motDePasse });
      setAuthToken(response.data.token);
      const payload = decodeJwtPayload(response.data.token);
      window.location.href = redirectByRole(payload.role);
    } catch {
      setErreur('Email ou mot de passe incorrect');
    }
  };

  return (
    <>
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />

      <div style={{
        position: 'relative', zIndex: 10,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(99,220,180,0.25)',
        borderRadius: '20px', padding: '40px 36px', width: '340px',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 0 60px rgba(29,158,117,0.12), inset 0 1px 0 rgba(255,255,255,0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            fontFamily: "'Mrs Saint Delafield', cursive",
            fontSize: '40px',
            color: '#bc372e',
            lineHeight: 1
          }}>Food Bridge</div>
        </div>

        {['Email', 'Mot de passe'].map((label, i) => (
          <div key={i} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', color: 'rgba(99,220,180,0.7)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '7px' }}>
              {label}
            </label>
            <input
              type={i === 0 ? 'email' : 'password'}
              value={i === 0 ? email : motDePasse}
              onChange={(e) => i === 0 ? setEmail(e.target.value) : setMotDePasse(e.target.value)}
              placeholder={i === 0 ? 'votre@email.com' : '••••••••'}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(99,220,180,0.2)', borderRadius: '10px',
                padding: '11px 14px', color: 'white', fontSize: '14px', outline: 'none'
              }}
            />
          </div>
        ))}

        {erreur && <p style={{ color: '#f09595', fontSize: '13px', marginTop: '8px' }}>{erreur}</p>}

        <button onClick={handleSubmit} style={{
          width: '100%', marginTop: '22px', padding: '13px',
          background: 'linear-gradient(135deg, #1d9e75, #0f6e56)',
          border: 'none', borderRadius: '10px',
          color: 'white', fontSize: '14px', fontWeight: 600,
          letterSpacing: '1px', cursor: 'pointer',
          boxShadow: '0 4px 24px rgba(29,158,117,0.4)'
        }}>
          SE CONNECTER
        </button>

        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(99,220,180,0.2), transparent)', margin: '20px 0' }} />
        <div style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          Système sécurisé · JWT · Spring Boot
        </div>
      </div>
    </div>
    <AppFooter />
    </>
  );
}
