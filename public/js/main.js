// Auto-hide flash messages
document.addEventListener('DOMContentLoaded', function () {
  const flash = document.querySelector('.flash');
  if (flash) {
    setTimeout(() => {
      flash.style.transition = 'all 0.5s ease';
      flash.style.opacity = '0';
      flash.style.transform = 'translateX(-50%) translateY(-20px)';
      setTimeout(() => flash.remove(), 500);
    }, 4000);
  }

  // Animate match bars on scroll
  const bars = document.querySelectorAll('.match-bar-fill');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = e.target.style.width;
        e.target.style.width = '0%';
        setTimeout(() => { e.target.style.width = target; }, 100);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => observer.observe(b));

  // Animate stat numbers
  document.querySelectorAll('.stat-num').forEach(el => {
    const text = el.textContent;
    const num = parseInt(text.replace(/\D/g, ''));
    const suffix = text.replace(/[0-9]/g, '');
    if (!num) return;
    let current = 0;
    const step = num / 50;
    const timer = setInterval(() => {
      current = Math.min(current + step, num);
      el.textContent = Math.floor(current) + suffix;
      if (current >= num) clearInterval(timer);
    }, 30);
  });

  // Card hover glow effect
  document.querySelectorAll('.profile-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(124,58,237,0.04), white)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
});

// Mobile menu toggle
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  if (!navLinks) return;
  const isOpen = navLinks.style.display === 'flex';
  if (isOpen) {
    navLinks.style.display = 'none';
  } else {
    Object.assign(navLinks.style, {
      display: 'flex', flexDirection: 'column',
      position: 'absolute', top: '68px', left: '0', right: '0',
      background: 'rgba(255,255,255,0.98)', padding: '1rem 1.5rem',
      borderBottom: '1px solid rgba(124,58,237,0.15)',
      zIndex: '999', gap: '0.3rem',
      boxShadow: '0 8px 32px rgba(124,58,237,0.15)',
      backdropFilter: 'blur(20px)'
    });
  }
}
