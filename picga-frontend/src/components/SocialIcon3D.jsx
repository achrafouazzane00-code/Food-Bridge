export default function SocialIcon3D({ icon, color, delay = 0, link, isHovered, rotation, onHover, onLeave }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '90px', height: '90px',
        borderRadius: '24px',
        background: 'white',
        boxShadow: isHovered ? '0 24px 50px rgba(188,55,46,0.35)' : '0 16px 40px rgba(0,0,0,0.1)',
        fontSize: '36px',
        textDecoration: 'none',
        cursor: 'pointer',
        transform: isHovered ? 'scale(1.25) rotate(0deg)' : `scale(1) rotate(${rotation}deg)`,
        transition: 'transform 0.4s ease, box-shadow 0.4s ease',
        animation: isHovered ? 'none' : `bounce3d 3.5s ease-in-out ${delay}s infinite`
      }}
    >
      <span style={{ color, fontSize: '32px', display: 'flex' }}>{icon}</span>

      <style>{`
        @keyframes bounce3d {
          0%, 100% { transform: translateY(0px) rotate(${rotation}deg); }
          25% { transform: translateY(-12px) rotate(${rotation - 4}deg); }
          50% { transform: translateY(0px) rotate(${rotation}deg); }
          75% { transform: translateY(-6px) rotate(${rotation + 4}deg); }
        }
      `}</style>
    </a>
  );
}