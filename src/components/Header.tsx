import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Github, Instagram, Linkedin } from 'lucide-react';
import logoImage from '../img/logo.png';
import ndMonogram from '../img/nd-monogram.png';

const NdMonogram: React.FC<{ className?: string }> = ({ className = '' }) => (
  <img
    src={ndMonogram}
    alt="Notre Dame Athletics monogram"
    className={`h-12 w-12 md:h-14 md:w-14 object-contain shrink-0 ${className}`}
  />
);

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      setIsScrolled(scrolled > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (scrolled / docHeight) * 100 : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const menu = mobileMenuRef.current;
    const focusable = menu?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])'
    );
    focusable?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== 'Tab' || !focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  const navigation = [
    { name: 'COMPETITIONS', href: '#competitions' },
    { name: 'DOCS', href: '#documentation' },
    { name: 'ABOUT', href: '#about' },
    { name: 'TEAM', href: '#team' },
    { name: 'SPONSORS', href: '#sponsors' },
    { name: 'OUTCOMES', href: '#outcomes' },
  ];

  const socialLinks = [
    { name: 'Instagram', icon: Instagram, href: 'https://www.instagram.com/uavnd_?igsh=MXVicmVyZDV3cTJvcQ==' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://www.linkedin.com/in/unmanned-aerial-vehicles-of-notre-dame-0655ba388' },
    { name: 'GitHub', icon: Github, href: 'https://github.com/uavnd-hub' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[72px] md:h-[90px] transition-colors duration-300 ${
        isScrolled || isMenuOpen
          ? 'bg-[#17191aea] backdrop-blur-[15px] border-b border-line'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav className="h-full px-[5%] md:px-[4.5%] flex items-center justify-between" aria-label="Primary">
        <a href="#home" className="flex items-center gap-3 md:gap-3.5">
          <img
            src={logoImage}
            alt="UAV ND logo"
            className="w-12 h-12 md:w-16 md:h-16 object-contain"
          />
          <span>
            <strong className="block text-xl md:text-[24px] font-bold text-white tracking-[-0.5px] leading-none">
              UAV ND
            </strong>
            <small className="block font-mono text-[8px] md:text-[10px] tracking-[1.2px] text-white/90 mt-1.5">
            </small>
          </span>
        </a>

        <div className="hidden lg:flex items-center gap-2 font-mono text-[10px] tracking-[1px]">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="text-white font-bold px-3 py-2 hover:text-nd-blue hover:bg-accent transition-colors duration-200"
            >
              {item.name}
            </a>
          ))}
          <a href="#contact" className="btn-join ml-2">
            JOIN<span className="sr-only"> UAV ND</span>
          </a>
          <NdMonogram className="ml-1" />
        </div>

        <div className="hidden md:flex lg:hidden items-center gap-3">
          <a href="#contact" className="btn-join">JOIN<span className="sr-only"> UAV ND</span></a>
          <NdMonogram />
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <a href="#contact" className="btn-join hidden sm:inline-flex md:hidden">JOIN<span className="sr-only"> UAV ND</span></a>
          <NdMonogram className="hidden sm:block md:hidden" />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="text-white hover:text-accent-soft transition-colors"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
          >
            {isMenuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Progress indicator — decorative */}
      <div
        className="absolute left-0 bottom-0 h-[2px] bg-accent transition-[width] duration-150 ease-control"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {isMenuOpen && (
        <div
          id="mobile-nav"
          ref={mobileMenuRef}
          className="lg:hidden absolute top-full left-0 right-0 bg-ink/98 border-b border-line backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="px-[5%] py-6 space-y-1">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="block font-mono text-[11px] tracking-[1px] font-bold text-white hover:text-nd-blue hover:bg-accent px-3 py-3 border-b border-line/50 transition-colors"
                onClick={closeMenu}
              >
                {item.name}
              </a>
            ))}
            <a
              href="#contact"
              className="block font-mono text-[11px] tracking-[1px] text-paper py-3"
              onClick={closeMenu}
            >
              CONTACT / JOIN
            </a>
            <div className="flex items-center gap-5 pt-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="text-white hover:text-accent-soft transition-colors"
                    aria-label={`UAV ND on ${social.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
