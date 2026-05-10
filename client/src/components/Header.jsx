export default function Header({ activeTab, onTabChange }) {
  return (
    <header className="header">
      <div className="header-inner">
        {/* Brand */}
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">🍽️</div>
          <div className="brand-text">
            <h1>Hotel Order Bot</h1>
            <p>AI-Powered Restaurant Dashboard</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="tab-nav" role="tablist" aria-label="Dashboard sections">
          <button
            id="tab-orders"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => onTabChange('orders')}
          >
            <span>📋</span>
            <span>Live Orders</span>
          </button>
          <button
            id="tab-menu"
            role="tab"
            aria-selected={activeTab === 'menu'}
            className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => onTabChange('menu')}
          >
            <span>🍕</span>
            <span>Menu Manager</span>
          </button>
          <button
            id="tab-kiosk"
            role="tab"
            aria-selected={activeTab === 'kiosk'}
            className={`tab-btn tab-btn-kiosk ${activeTab === 'kiosk' ? 'active' : ''}`}
            onClick={() => onTabChange('kiosk')}
          >
            <span>🎙️</span>
            <span>Place Order</span>
          </button>
        </nav>

        {/* Live Badge */}
        <div className="live-badge" aria-label="Live feed active">
          <span className="live-dot" aria-hidden="true" />
          LIVE
        </div>
      </div>
    </header>
  );
}
