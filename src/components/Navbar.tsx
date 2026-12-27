import { useEffect, useState } from 'react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

const NAV_ITEMS = [
  { id: 'rates', label: 'Live Gold Prices' },
  { id: 'cities', label: 'City Gold Prices' },
  { id: 'calculator', label: 'Free Safe Loan Calculator' },
];

const Navbar = ({ activeSection, onNavigate }: NavbarProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = (section: string) => {
    onNavigate(section);
    setIsMenuOpen(false);
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-200 ${
        isScrolled ? 'border-white/10 bg-nightshadow/95 shadow-md shadow-nightshadow/30 backdrop-blur' : 'border-white/10 bg-nightshadow'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <button
          type="button"
          onClick={() => handleNavigate('rates')}
          className="flex items-center gap-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2"
          aria-label="sthitaswarna home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sandtan to-sandshadow text-lg font-bold text-nightshadow shadow-sm">
            S
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            sthitaswarna
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-gold-500 ${
                activeSection === item.id
                  ? 'bg-white/15 text-sandtan'
                  : 'text-white/80 hover:bg-white/10 hover:text-sandtan'
              }`}
              aria-current={activeSection === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
          <a
            href="#calculator"
            onClick={(event) => {
              event.preventDefault();
              handleNavigate('calculator');
            }}
            className="ml-3 inline-flex items-center rounded-lg bg-sandtan px-4 py-2 text-sm font-semibold text-nightshadow shadow-sm transition-colors hover:bg-sandshadow focus:outline-none focus:ring-2 focus:ring-sandtan focus:ring-offset-2"
          >
            Free Safe Loan Calculator
          </a>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-sandtan md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-white/10 bg-nightshadow px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  activeSection === item.id
                    ? 'bg-white/15 text-sandtan'
                    : 'text-white/85 hover:bg-white/10 hover:text-sandtan'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavigate('calculator')}
              className="mt-2 rounded-lg bg-sandtan px-3 py-2.5 text-center text-sm font-semibold text-nightshadow hover:bg-sandshadow"
            >
              Free Safe Loan Calculator
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;