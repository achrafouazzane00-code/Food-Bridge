export default function FloatingCard({ tag, title, text, delay = 0 }) {
  return (
    <div
      style={{
        flex: 1,
        background: 'white',
        border: '1px solid rgba(0,0,0,0.06)',
        borderRadius: '20px',
        padding: '44px 40px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
        animation: `float 6s ease-in-out ${delay}s infinite`
      }}
    >
      <div style={{
        fontSize: '11px', letterSpacing: '2px',
        color: '#bc372e', marginBottom: '16px', fontWeight: 700
      }}>
        {tag}
      </div>
      <h3 style={{ fontSize: '26px', fontWeight: 700, marginBottom: '16px', lineHeight: 1.3, color: '#1d1d1f' }}>
        {title}
      </h3>
      <p style={{ fontSize: '15px', color: '#6e6e73', lineHeight: 1.7 }}>
        {text}
      </p>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          50% { transform: translateY(-20px) rotateX(2deg) rotateY(-2deg); }
        }
      `}</style>
    </div>
  );
}