import ScrollReveal from './ScrollReveal';

export default function RoadmapStep({ number, title, desc, icon, align }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: align === 'left' ? 'flex-start' : 'flex-end',
      width: '100%', marginBottom: '80px', position: 'relative'
    }}>
      <ScrollReveal direction={align === 'left' ? 'left' : 'right'}>
        <div style={{
          width: '420px',
          background: 'white',
          borderRadius: '24px',
          padding: '32px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
          position: 'relative'
        }}>
          <div style={{
            width: '56px', height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #bc372e, #a82519)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px', color: 'white', marginBottom: '20px',
            boxShadow: '0 8px 20px rgba(188,55,46,0.35)'
          }}>
            {icon}
          </div>
          <div style={{ fontSize: '12px', letterSpacing: '2px', color: '#bc372e', fontWeight: 700, marginBottom: '6px' }}>
            ÉTAPE {number}
          </div>
          <h3 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '10px', color: '#1d1d1f' }}>
            {title}
          </h3>
          <p style={{ fontSize: '14px', color: '#6e6e73', lineHeight: 1.6 }}>
            {desc}
          </p>
        </div>
      </ScrollReveal>
    </div>
  );
}