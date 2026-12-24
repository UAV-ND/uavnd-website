import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Github, Instagram, Linkedin } from 'lucide-react';
import logoImage from '../img/logo.png';
import ndMonogram from '../img/nd-monogram.png';
import UsFlag from './UsFlag';

const HeaderMarks: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`items-center gap-1.5 sm:gap-2 shrink-0 ${className}`}>
    <img
      src={ndMonogram}
      alt="Notre Dame Athletics monogram"
      className="hidden sm:block h-12 w-12 md:h-14 md:w-14 object-contain"
    />
    <UsFlag className="block h-6 w-auto min-[360px]:h-7 min-[400px]:h-8 sm:h-[43px] md:h-[50px]" />
  </div>
);

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('');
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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const menu = mobileMenuRef.current;
    const menuItems = Array.from(
      menu?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []
    );
    const focusable = menuButtonRef.current ? [menuButtonRef.current, ...menuItems] : menuItems;
    menuItems[0]?.focus();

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
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, closeMenu]);

  const navigation = [
    { name: 'COMPETITIONS', href: '#competitions' },
    { name: 'ABOUT', href: '#about' },
    { name: 'TEAM', href: '#team' },
    { name: 'SPONSORS', href: '#sponsors' },
    { name: 'OUTCOMES', href: '#outcomes' },
    { name: 'CONTACT', href: '#contact' },
    { name: 'DOCS', href: '#documentation' },
  ];

  useEffect(() => {
    const ids = navigation.map((item) => item.href.slice(1));
    const handle = () => {
      const probe = window.innerHeight * 0.35;
      let current = '';
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      });
      setActiveSection(current);
    };
    handle();
    window.addEventListener('scroll', handle, { passive: true });
    window.addEventListener('resize', handle);
    return () => {
      window.removeEventListener('scroll', handle);
      window.removeEventListener('resize', handle);
    };
    // navigation is static
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      <nav className="h-full px-3 min-[360px]:px-[5%] md:px-[4.5%] flex items-center justify-between gap-2 min-[400px]:gap-3" aria-label="Primary">
        <a href="#home" className="flex items-center min-w-0" aria-label="UAV ND home">
          <img
            src={logoImage}
            alt="UAV ND"
            className="h-8 min-[360px]:h-9 min-[400px]:h-10 sm:h-12 md:h-14 w-auto object-contain shrink-0"
          />
        </a>

        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 font-mono text-[11px] tracking-[0.8px] xl:tracking-[1px]">
          {navigation.map((item) => {
            const isCurrent = activeSection === item.href.slice(1);
            return (
              <a
                key={item.name}
                href={item.href}
                aria-current={isCurrent ? 'true' : undefined}
                className={`relative font-bold px-2 xl:px-3 py-2 transition-colors duration-200 hover:text-nd-blue hover:bg-accent ${
                  isCurrent
                    ? 'text-accent-soft after:absolute after:left-2 after:right-2 xl:after:left-3 xl:after:right-3 after:bottom-0 after:h-[2px] after:bg-accent'
                    : 'text-white'
                }`}
              >
                {item.name}
              </a>
            );
          })}
          <a href="#join" className="btn-join ml-2">
            JOIN<span className="sr-only"> UAV ND</span>
          </a>
          <a href="#partner" className="btn-join ml-2">
            PARTNER<span className="sr-only"> with UAV ND</span>
          </a>
          <HeaderMarks className="flex ml-2" />
        </div>

        <div className="flex lg:hidden items-center gap-1 min-[360px]:gap-1.5 sm:gap-3 shrink-0">
          <a href="#join" className="btn-join px-2 min-[360px]:px-2.5 sm:px-[17px]">
            JOIN<span className="sr-only"> UAV ND</span>
          </a>
          <a href="#partner" className="btn-join px-2 min-[360px]:px-2.5 sm:px-[17px]">
            PARTNER<span className="sr-only"> with UAV ND</span>
          </a>
          <HeaderMarks className="flex" />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="text-white hover:text-accent-soft transition-colors p-2.5 -mr-2.5"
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
          className="lg:hidden fixed inset-x-0 top-[72px] md:top-[90px] bottom-0 bg-black/60"
          aria-hidden="true"
          onClick={closeMenu}
        />
      )}

      {isMenuOpen && (
        <div
          id="mobile-nav"
          ref={mobileMenuRef}
          className="lg:hidden absolute top-full left-0 right-0 bg-ink border-b border-line shadow-lg max-h-[calc(100dvh-72px)] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="px-[5%] py-6 space-y-1">
            {navigation.map((item) => {
              const isCurrent = activeSection === item.href.slice(1);
              return (
                <a
                  key={item.name}
                  href={item.href}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`block font-mono text-[11px] tracking-[1px] font-bold hover:text-nd-blue hover:bg-accent px-3 py-3 border-b border-line/50 transition-colors ${
                    isCurrent ? 'text-accent-soft bg-accent/10' : 'text-white'
                  }`}
                  onClick={closeMenu}
                >
                  {item.name}
                </a>
              );
            })}
            <div className="grid grid-cols-2 gap-2 pt-5">
              <a
                href="#join"
                className="btn-primary"
                onClick={closeMenu}
              >
                Join UAV ND
              </a>
              <a
                href="#partner"
                className="btn-primary"
                onClick={closeMenu}
              >
                Partner with us
              </a>
            </div>
            <div className="flex items-center gap-1 pt-4 -ml-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="inline-flex items-center justify-center w-11 h-11 text-white hover:text-accent-soft transition-colors"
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
