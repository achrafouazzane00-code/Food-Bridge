import { useEffect, useRef, useState } from 'react';

export default function ScrollStory({ steps }) {
  const containerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const totalHeight = rect.height - window.innerHeight;
      const scrolled = -rect.top;

      const ratio = Math.min(Math.max(scrolled / totalHeight, 0), 1);
      setProgress(ratio);

      const index = Math.min(
        steps.length - 1,
        Math.floor(ratio * steps.length)
      );
      setActiveIndex(index);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [steps.length]);

  return (
    <div ref={containerRef} style={{ height: `${steps.length * 100}vh`, position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>

        {steps.map((step, i) => (
          <div key={i} style={{
            position: 'absolute', inset: 0,
            opacity: i === activeIndex ? 1 : 0,
            transition: 'opacity 0.6s ease',
            zIndex: i === activeIndex ? 2 : 1
          }}>
            <video autoPlay muted loop playsInline style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%', objectFit: 'cover'
            }}>
              <source src={step.media} type="video/mp4" />
            </video>

            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.2))'
            }} />

            <div style={{
              position: 'absolute', bottom: '100px', left: '60px',
              maxWidth: '500px', color: 'white'
            }}>
              <div style={{ fontSize: '20px', letterSpacing: '3px', color: '#f0997b', marginBottom: '15px', fontWeight: 700 }}>
                ÉTAPE {i + 1} / {steps.length}
              </div>
              <h2 style={{ fontFamily: "'Mrs Saint Delafield', cursive", fontSize: '70px', fontWeight: 700, marginBottom: '16px', lineHeight: 1.2 }}>
                {step.title}
              </h2>
              <p style={{ fontSize: '20px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                {step.desc}
              </p>
            </div>
          </div>
        ))}

        {/* Indicateur de progression */}
        <div style={{
          position: 'absolute', bottom: '40px', left: '60px',
          display: 'flex', gap: '8px', zIndex: 3
        }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              width: i === activeIndex ? '32px' : '8px',
              height: '4px', borderRadius: '4px',
              background: i === activeIndex ? '#bc372e' : 'rgba(255,255,255,0.4)',
              transition: 'all 0.4s ease'
            }} />
          ))}
        </div>

      </div>
    </div>
  );
}