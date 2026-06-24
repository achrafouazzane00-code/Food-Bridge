import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ children, direction = 'left' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const offset = direction === 'left' ? '-250px' : '250px';

  return (
    <div
      ref={ref}
      style={{
        transform: visible ? 'translateX(0)' : `translateX(${offset})`,
        opacity: visible ? 1 : 0,
        transition: 'transform 0.8s ease-out, opacity 0.8s ease-out',
        flex: 1
      }}
    >
      {children}
    </div>
  );
}