import { Link, useNavigate } from 'react-router-dom'

const ICON = (name, alt, size = 'md') => (
  <img src={`/icons/icon-${name}.png`} alt={alt} className={`icon icon-${size}`} />
)

export default function LandingPage() {
  const navigate = useNavigate()

  const features = [
    { icon: 'leaf',  alt: 'Leaf',  title: 'Track Your Impact',      desc: 'Log carbon emissions from transit, utilities, and shopping in seconds. See your environmental footprint in real-time.' },
    { icon: 'chart', alt: 'Chart', title: 'Visual Analytics',        desc: 'Beautiful charts that show your emission trends over time and break them down by category.' },
    { icon: 'ai',    alt: 'AI',    title: 'AI-Powered Insights',     desc: 'Get personalized suggestions from our AI advisor tailored to your specific carbon data patterns.' },
    { icon: 'trophy',alt: 'Trophy',title: 'Eco Challenges',          desc: 'Join gamified sustainability challenges and compete with others to make the biggest impact.' },
  ]

  const steps = [
    { num: '01', title: 'Create your account',  desc: 'Sign up in seconds. No credit card required.' },
    { num: '02', title: 'Log your activities',  desc: 'Add your transit, utility, and shopping data daily.' },
    { num: '03', title: 'Get AI insights',       desc: 'Our AI analyzes your data and suggests improvements.' },
    { num: '04', title: 'Join challenges',       desc: 'Compete and earn badges for sustainable habits.' },
  ]

  const barHeights = [35, 55, 45, 70, 60, 80, 50]
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']

  return (
    <div>
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="nav-logo">
          <img src="/placeholder.png" alt="EcoPulse" />
          EcoPulse
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>
        <div className="nav-actions">
          <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <div>
              <div className="hero-badge">
                {ICON('leaf', 'Leaf', 'xs')} Become CO&#8322; neutral
              </div>
              <h1 className="hero-title">
                Small effort.<br />
                <span>Big impact.</span>
              </h1>
              <p className="hero-subtitle">
                Automated carbon footprint tracking, AI-powered lifestyle suggestions,
                and gamified eco-challenges that transform climate data into sustainable daily habits.
              </p>
              <div className="hero-cta">
                <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
                  Get Started Free
                </button>
                <button className="btn btn-outline btn-lg" onClick={() => navigate('/login')}>
                  Log in
                </button>
              </div>
            </div>

            {/* Hero visual card */}
            <div className="hero-visual">
              <div style={{ position: 'relative' }}>
                {/* Floating eco icons — now using img tags, animation works */}
                <div className="float-icon" style={{ top: '-20px', left: '20px' }}>
                  <img src="/icons/icon-globe.png" alt="Globe" className="icon icon-lg" />
                </div>
                <div className="float-icon" style={{ top: '40px', right: '-15px' }}>
                  <img src="/icons/icon-recycle.png" alt="Recycle" className="icon icon-lg" />
                </div>
                <div className="float-icon" style={{ bottom: '30px', left: '-20px' }}>
                  <img src="/icons/icon-water.png" alt="Water" className="icon icon-lg" />
                </div>
                <div className="float-icon" style={{ bottom: '-10px', right: '30px' }}>
                  <img src="/icons/icon-leaf.png" alt="Leaf" className="icon icon-lg" />
                </div>

                <div className="hero-card">
                  <div className="hero-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {ICON('chart', 'Chart', 'sm')} Your Carbon Footprint
                  </div>
                  <div className="mini-bar-chart">
                    {barHeights.map((h, i) => (
                      <div key={i} style={{ flex: 1 }}>
                        <div className={`mini-bar${i === 5 ? ' active' : ''}`} style={{ height: `${h}%` }} />
                        <div className="mini-bar-label">{months[i]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="hero-stat-row">
                    <div className="hero-stat">
                      <div className="hero-stat-num">-23%</div>
                      <div className="hero-stat-desc">This month</div>
                    </div>
                    <div className="hero-stat">
                      <div className="hero-stat-num">42kg</div>
                      <div className="hero-stat-desc">CO&#8322; saved</div>
                    </div>
                    <div className="hero-stat">
                      <div className="hero-stat-num" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        <img src="/icons/icon-trophy.png" alt="Trophy" className="icon icon-sm" /> 5
                      </div>
                      <div className="hero-stat-desc">Challenges</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center' }}>
            <div className="section-tag">
              {ICON('star', 'Star', 'xs')} Features
            </div>
            <h2 className="section-title">Everything you need to<br />go carbon neutral</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              EcoPulse gives you all the tools to understand, track, and reduce your environmental footprint.
            </p>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">
                  <img src={`/icons/icon-${f.icon}.png`} alt={f.alt} className="icon icon-xl" />
                </div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section" id="how-it-works" style={{ background: 'var(--neutral-50)' }}>
        <div className="container">
          <div style={{ textAlign: 'center' }}>
            <div className="section-tag">
              {ICON('rocket', 'Rocket', 'xs')} How it works
            </div>
            <h2 className="section-title">Start reducing your footprint<br />in 4 simple steps</h2>
          </div>
          <div className="steps-grid">
            {steps.map(s => (
              <div key={s.num} className="step-card">
                <div className="step-num">{s.num}</div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats banner */}
      <section style={{ background: 'var(--white)', padding: 'var(--space-16) 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-8)', textAlign: 'center' }}>
            {[
              { val: '10k+', label: 'Active Users' },
              { val: '500t', label: 'CO\u2082 Tracked' },
              { val: '98%',  label: 'Satisfaction' },
            ].map(s => (
              <div key={s.val}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 900, color: 'var(--green-600)', letterSpacing: '-1px' }}>{s.val}</div>
                <div style={{ color: 'var(--neutral-500)', fontSize: '0.95rem', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ background: 'var(--neutral-50)' }}>
        <div className="container">
          <div className="cta-section">
            <h2>Ready to make a difference?</h2>
            <p>Join thousands of people already tracking their carbon footprint with EcoPulse.</p>
            <button className="btn btn-white btn-lg" onClick={() => navigate('/register')}>
              Start for free
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src="/icons/icon-leaf.png" alt="Leaf" className="icon icon-sm" style={{ filter: 'brightness(2)' }} />
                EcoPulse
              </div>
              <p className="footer-desc">Empowering individuals to track and reduce their carbon footprint through AI-powered insights and gamified challenges.</p>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#how-it-works">How it works</a></li>
                <li><Link to="/register">Get Started</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Account</h4>
              <ul>
                <li><Link to="/login">Log in</Link></li>
                <li><Link to="/register">Register</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <ul>
                <li><a href="#">About</a></li>
                <li><a href="#">Privacy</a></li>
                <li><a href="#">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 EcoPulse. All rights reserved.</span>
            <span>Made with <img src="/icons/icon-leaf.png" alt="leaf" className="icon icon-xs" style={{ filter: 'brightness(2)', display: 'inline', margin: '0 2px' }} /> for the planet</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
