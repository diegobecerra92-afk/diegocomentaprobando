import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Button } from './components/ui/button';

type FeatureCard = {
  title: string;
  description: string;
  stat: string;
  statLabel: string;
};

const brands = ['Vortex', 'Nimbus', 'Prysma', 'Cirrus', 'Kynder', 'Halcyn'];

const featureCards: FeatureCard[] = [
  {
    title: 'Lightning Workflows',
    description:
      "Automate repetitive tasks with intelligent pipelines that adapt to your team's rhythm and velocity.",
    stat: '3.2x faster',
    statLabel: 'pipeline throughput'
  },
  {
    title: 'Deep-Dive Analytics',
    description:
      'Uncover patterns hiding in your funnel. Real-time cohort analysis with zero configuration required.',
    stat: '148%',
    statLabel: 'avg. conversion lift'
  },
  {
    title: 'Compliance Engine',
    description:
      'SOC 2, GDPR, and HIPAA guardrails baked into every interaction. Audit trails generated automatically.',
    stat: 'Zero',
    statLabel: 'compliance incidents'
  }
];

const testimonials = [
  {
    initials: 'CW',
    name: 'Clara Whitfield',
    role: 'VP Revenue, Meridian Health',
    quote:
      'APEX gave us one control center for every stage of the revenue lifecycle. We cut handoff lag and scaled with confidence.'
  },
  {
    initials: 'DT',
    name: 'Derek Tanaka',
    role: 'Growth Lead, Baseform',
    quote:
      'Our GTM motion finally feels synchronized. Routing, sequencing, and attribution are all flowing from one clean system.'
  },
  {
    initials: 'SR',
    name: 'Simone Reuter',
    role: 'CRO, Alpenhaus Group',
    quote:
      'We replaced five disconnected tools and saw immediate impact in pipeline velocity and forecast confidence within weeks.'
  }
];

function useHls(videoRef: RefObject<HTMLVideoElement>, src: string) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      return;
    }

    let disposed = false;

    const mount = async () => {
      try {
        const importFromUrl = new Function('u', 'return import(/* @vite-ignore */ u)') as (u: string) => Promise<{ default: { new (): { loadSource: (url: string) => void; attachMedia: (media: HTMLMediaElement) => void; destroy: () => void }; isSupported: () => boolean } }>;
        const hlsModule = await importFromUrl('https://cdn.jsdelivr.net/npm/hls.js@1.5.20/+esm');
        if (disposed || !videoRef.current) return;
        const Hls = hlsModule.default;
        if (Hls.isSupported()) {
          const hls = new Hls();
          hls.loadSource(src);
          hls.attachMedia(videoRef.current);
          return () => hls.destroy();
        }
      } catch {
        video.src = src;
      }
      return undefined;
    };

    let cleanup: (() => void) | undefined;
    mount().then((result) => {
      cleanup = result;
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [src, videoRef]);
}

function HlsVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useHls(ref, src);
  return <video ref={ref} className={className} autoPlay muted loop playsInline />;
}

function Badge({ left, right }: { left: string; right: string }) {
  return (
    <div className="liquid-glass badge-pill">
      <span>{left}</span>
      <span className="badge-nested">
        {right} <span aria-hidden="true">›</span>
      </span>
    </div>
  );
}

function App() {
  const marqueeItems = useMemo(() => [...brands, ...brands], []);

  return (
    <div className="page">
      <section className="hero-section">
        <video className="hero-video" autoPlay loop muted playsInline>
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260309_042944_4a2205b7-b061-490a-852b-92d9e9955ce9.mp4" />
        </video>
        <div className="hero-overlay" />

        <div className="hero-content">
          <nav className="liquid-glass nav-shell">
            <div className="logo-wrap">
              <div className="logo-mark">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </div>
              <span>APEX</span>
            </div>
            <div className="nav-links">
              <button>Features <span aria-hidden="true">⌄</span></button>
              <button>Solutions</button>
              <button>Plans</button>
              <button>Learning <span aria-hidden="true">⌄</span></button>
            </div>
            <Button variant="hero" size="sm">Sign Up</Button>
          </nav>

          <div className="hero-main">
            <Badge left="Nova+ Launched!" right="Explore" />
            <h1>Accelerate Your<br />Revenue Growth Now</h1>
            <p>
              Drive your funnel forward with clever workflows, analytics, and seamless lead management.
            </p>
            <div className="cta-row">
              <Button variant="hero">Start Free Right Now</Button>
              <Button variant="heroSecondary">Schedule a Consult</Button>
            </div>
          </div>

          <div className="social-proof">
            <p>Relied on by brands<br />across the globe</p>
            <div className="marquee-wrap">
              <div className="marquee-track animate-marquee">
                {marqueeItems.map((name, index) => (
                  <div className="marquee-item" key={`${name}-${index}`}>
                    <span className="liquid-glass mini-icon">{name[0]}</span>{name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="video-section section-spacious">
        <HlsVideo src="https://stream.mux.com/Jwr2RhmsNrd6GEspBNgm02vJsRZAGlaoQIh4AucGdASw.m3u8" className="video-bg" />
        <div className="overlay-top" /><div className="overlay-bottom" /><div className="overlay-dark" />
        <div className="section-content max-6xl">
          <Badge left="Core Platform" right="Overview" />
          <h2>Built for Teams That<br />Ship Relentlessly</h2>
          <p className="section-sub">Three pillars that keep your revenue engine humming without the operational drag.</p>
          <div className="features-grid">
            {featureCards.map((card) => (
              <article key={card.title} className="liquid-glass feature-card">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <div className="stat-line" />
                <strong>{card.stat}</strong>
                <span>{card.statLabel}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-spacious max-6xl chess-grid">
        <div className="liquid-glass media-card"><HlsVideo src="https://stream.mux.com/1CCfG6mPC7LbMOAs6iBOfPeNd3WaKlZuHuKHp00G62j8.m3u8" className="card-video" /></div>
        <div>
          <Badge left="Smart Routing" right="New" />
          <h2>Every Lead Finds<br />Its Perfect Path</h2>
          <p className="section-sub">Intelligent lead scoring meets adaptive routing. Each prospect is matched to the rep, sequence, and cadence most likely to convert — in real time.</p>
          <ul className="bullet-list">
            <li><span />AI-scored lead qualification</li>
            <li><span />Dynamic rep assignment</li>
            <li><span />Multi-touch attribution</li>
          </ul>
          <div className="cta-row"><Button variant="hero">See It in Action</Button><Button variant="heroSecondary">Read the Docs</Button></div>
        </div>
      </section>

      <section className="section-spacious max-6xl chess-grid reverse-grid">
        <div className="content-reverse">
          <Badge left="Pipeline Studio" right="Beta" />
          <h2>Design Funnels<br />That Actually Close</h2>
          <p className="section-sub">Drag-and-drop pipeline builder with live conversion metrics at every stage. See exactly where deals stall and why.</p>
          <div className="stat-grid">
            {[
              ['47.2%', 'win-rate increase'],
              ['12 days', 'shorter sales cycle'],
              ['2.8x', 'deal velocity'],
              ['91%', 'forecast accuracy']
            ].map(([value, label]) => (
              <div key={value} className="liquid-glass stat-card"><strong>{value}</strong><span>{label}</span></div>
            ))}
          </div>
          <Button variant="hero">Try Pipeline Studio</Button>
        </div>
        <div className="liquid-glass media-card media-reverse"><HlsVideo src="https://stream.mux.com/f0001qPDy00mvqP023lqK3lWx31uHvxirFCHK1yNLczzqxY.m3u8" className="card-video" /></div>
      </section>

      <section className="video-section section-spacious numbers-section">
        <HlsVideo src="https://stream.mux.com/Kec29dVyJgiPdtWaQtPuEiiGHkJIYQAVUJcNiIHUYeo.m3u8" className="video-bg" />
        <div className="numbers-overlay" />
        <div className="section-content max-6xl center-text">
          <div className="hero-metric">$4.7B</div>
          <h3>Revenue influenced</h3>
          <p className="section-sub">Measured over the last twelve months across active customer deployments.</p>
          <div className="liquid-glass metrics-panel">
            <div><strong>18M</strong><span>Leads processed monthly</span></div>
            <div><strong>99.97%</strong><span>Platform uptime</span></div>
          </div>
        </div>
      </section>

      <section className="section-spacious max-6xl testimonials">
        <h2>Trusted by Revenue<br />Leaders Everywhere</h2>
        <p className="section-sub">Hear from the teams that made the switch.</p>
        <div className="testimonial-grid">
          {testimonials.map((t, idx) => (
            <article key={t.initials} className={`liquid-glass testimonial-card ${idx === 1 ? 'middle' : ''}`}>
              <p>“{t.quote}”</p>
              <div className="stat-line" />
              <div className="person"><div className="avatar">{t.initials}</div><div><strong>{t.name}</strong><span>{t.role}</span></div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="video-section cta-footer-wrap">
        <HlsVideo src="https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8" className="video-bg" />
        <div className="numbers-overlay" />
        <div className="max-6xl section-content">
          <div className="liquid-glass cta-card center-text">
            <h2>Ready to Outpace<br />Your Pipeline Targets?</h2>
            <p className="section-sub">Join 2,400+ teams already accelerating revenue with APEX. No credit card required.</p>
            <div className="cta-row center-row"><Button variant="hero">Start Free Today</Button><Button variant="heroSecondary">Talk to Sales</Button></div>
          </div>
          <footer className="footer">
            <div className="footer-grid">
              <div className="footer-brand">
                <div className="logo-wrap"><div className="logo-mark" /><span>APEX</span></div>
                <p>Revenue acceleration, intelligently orchestrated for modern teams.</p>
              </div>
              <div><h4>Product</h4><a>Features</a><a>Pricing</a><a>Integrations</a><a>Changelog</a><a>Roadmap</a></div>
              <div><h4>Company</h4><a>About</a><a>Blog</a><a>Careers</a><a>Press</a></div>
              <div><h4>Resources</h4><a>Documentation</a><a>Community</a><a>Support</a><a>Status</a></div>
            </div>
            <div className="footer-bottom"><span>© 2026 APEX Inc.</span><div><a>Privacy</a><a>Terms</a><a>Cookies</a></div></div>
          </footer>
        </div>
      </section>
    </div>
  );
}

export default App;
