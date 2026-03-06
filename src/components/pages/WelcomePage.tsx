// ============================================
// DaharBrowser - Welcome Page
// Landing page for the browser
// ============================================

import {
  Globe,
  Database,
  Calculator,
  Server,
  FolderOpen,
  ExternalLink,
  Shield,
  Zap,
  Code
} from 'lucide-react';

interface QuickLink {
  title: string;
  url: string;
  icon: React.ElementType;
  description: string;
  color: string;
}

const quickLinks: QuickLink[] = [
  {
    title: 'TerraSim',
    url: 'dahar://terrasim',
    icon: Database,
    description: 'Geotechnical simulation software',
    color: 'text-blue-400',
  },
  {
    title: 'TerraPile',
    url: 'dahar://terrapile',
    icon: Calculator,
    description: 'Pile foundation analysis',
    color: 'text-army-400',
  },
  {
    title: 'FastAPI',
    url: 'dahar://fastapi',
    icon: Server,
    description: 'Backend API dashboard',
    color: 'text-teal-400',
  },
  {
    title: 'Projects',
    url: 'dahar://projects',
    icon: FolderOpen,
    description: 'Manage project files',
    color: 'text-yellow-400',
  },
];

const recentSites = [
  { title: 'Google', url: 'https://google.com', favicon: 'https://www.google.com/favicon.ico' },
  { title: 'GitHub', url: 'https://github.com', favicon: 'https://github.com/favicon.ico' },
  { title: 'Stack Overflow', url: 'https://stackoverflow.com', favicon: 'https://stackoverflow.com/favicon.ico' },
  { title: 'Dahar Engineer', url: 'https://daharengineer.com', favicon: 'https://daharengineer.com/logo.png' },
];

export function WelcomePage() {

  const handleNavigate = (url: string) => {
    const event = new CustomEvent('navigate-to', { detail: { url } });
    window.dispatchEvent(event);
  };

  return (
    <div className="w-full h-full overflow-auto bg-dahar-bg">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(142, 154, 93, 0.3) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }} />
        </div>

        <div className="relative px-8 py-12 text-center">
          {/* Logo */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-dahar-accent/10 border border-dahar-accent/30 mb-6">
            <img src="/logo.png" alt="DaharBrowser" className='w-16 h-16' />
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold mb-3">
            Welcome to <span className="text-gradient">DaharBrowser</span>
          </h1>
          <p className="text-lg text-dahar-textMuted max-w-xl mx-auto mb-8">
            A specialized browser shell designed for Civil Engineering Software Development
          </p>

          {/* Search Bar */}
          <div className="max-w-lg mx-auto">
            <div
              onClick={() => {
                const input = document.getElementById('address-bar-input');
                input?.focus();
              }}
              className="flex items-center gap-3 px-4 py-3 bg-dahar-surface border border-dahar-border rounded-lg cursor-text hover:border-dahar-borderHover transition-colors"
            >
              <Globe className="w-5 h-5 text-dahar-textMuted" />
              <span className="text-dahar-textMuted">Search or enter URL...</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-sm font-medium text-dahar-textMuted uppercase tracking-wider mb-4">
            Quick Access
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickLinks.map((link) => (
              <button
                key={link.title}
                onClick={() => handleNavigate(link.url)}
                className="group p-4 bg-dahar-surface border border-dahar-border rounded-lg text-left hover:border-dahar-accent/50 hover:bg-dahar-surfaceHover transition-all"
              >
                <div className={`w-10 h-10 rounded-lg bg-dahar-bg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <link.icon className={`w-5 h-5 ${link.color}`} />
                </div>
                <h3 className="font-medium text-dahar-text mb-1">{link.title}</h3>
                <p className="text-xs text-dahar-textMuted">{link.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="px-8 py-8 border-t border-dahar-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-sm font-medium text-dahar-textMuted uppercase tracking-wider mb-4">
            Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-dahar-accent/10 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-dahar-accent" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Secure Sandboxing</h3>
                <p className="text-sm text-dahar-textMuted">
                  Tauri-based architecture ensures external websites cannot access your local files
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-dahar-accent/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-dahar-accent" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Lightweight & Fast</h3>
                <p className="text-sm text-dahar-textMuted">
                  Minimal RAM usage with Rust-powered backend for optimal performance
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-dahar-accent/10 flex items-center justify-center flex-shrink-0">
                <Code className="w-5 h-5 text-dahar-accent" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Developer Tools</h3>
                <p className="text-sm text-dahar-textMuted">
                  Built-in DevTools (F12), FastAPI integration, and Swagger UI support
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sites */}
      <div className="px-8 py-8 border-t border-dahar-border">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-dahar-textMuted uppercase tracking-wider">
              Popular Sites
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {recentSites.map((site) => (
              <button
                key={site.url}
                onClick={() => handleNavigate(site.url)}
                className="flex items-center gap-2 px-3 py-2 bg-dahar-surface border border-dahar-border rounded-lg hover:border-dahar-borderHover hover:bg-dahar-surfaceHover transition-colors"
              >
                <img
                  src={site.favicon}
                  alt=""
                  className="w-4 h-4"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <span className="text-sm">{site.title}</span>
                <ExternalLink className="w-3 h-3 text-dahar-textMuted" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-6 border-t border-dahar-border">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-xs text-dahar-textMuted">
          <div className="flex items-center gap-4">
            <span>DaharBrowser v1.0.0</span>
            <span>|</span>
            <span>Built with Tauri + React</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="hover:text-dahar-text transition-colors">Documentation</button>
            <button className="hover:text-dahar-text transition-colors">GitHub</button>
            <button className="hover:text-dahar-text transition-colors">Report Issue</button>
          </div>
        </div>
      </div>
    </div>
  );
}
