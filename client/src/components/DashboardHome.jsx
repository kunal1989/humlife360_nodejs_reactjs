const STATS_ROWS = [
  [
    { label: 'Weight', value: '100kg' },
    { label: 'BMI', value: '--.-' },
    { label: 'HbA1c', value: '10.0' },
  ],
  [
    { label: 'Fasting', value: '---' },
    { label: 'Food Cals', value: '----' },
    { label: 'Activity Cals', value: '----' },
  ],
  [
    { label: 'BBP followed', value: '--%' },
    { label: 'Data Entered', value: '0%' },
    { label: 'Meds. Taken', value: '--%' },
  ],
];

const BBP_RULES = [
  'R: Drink lemon water before lunch',
  'R: Take a brisk walk early in the morning before breakfast',
];

function DashboardHome({ firstName }) {
  return (
    <>
      <div className="hl360-quote-banner">
        <p>
          As long as you place one foot in front of the other, you&apos;ll walk around the world my
          son.
        </p>
        <footer>Origin Unknown</footer>
      </div>

      <div className="hl360-content-card">
        <div className="hl360-content-grid">
          <div className="hl360-content-grid__left">
            <div className="hl360-bbp-section">
              <h3>Your Best Balance Path Rules</h3>
              <div className="hl360-rule-list">
                {BBP_RULES.map((rule) => (
                  <button key={rule} type="button" className="hl360-rule-pill">
                    {rule}
                  </button>
                ))}
              </div>
              <div className="hl360-bbp-notice">Next BBP has to be selected till Aug 07th, 2026.</div>
              <p className="hl360-bbp-hint">Tap any rule to request a change to current BBP set.</p>
            </div>

            <article className="hl360-widget hl360-widget--humli">
              <h4>HumLi</h4>
              <div className="hl360-humli-row">
                <div>
                  <p className="hl360-humli-greeting">Hello {firstName},</p>
                  <p className="hl360-humli-help">How may I help you?</p>
                </div>
                <button type="button" className="hl360-humli-avatar" aria-label="Open HumLi">
                  <img src="/images/humli.png" alt="" />
                </button>
              </div>
            </article>

            <article className="hl360-widget hl360-widget--water">
              <h4>Water Balance</h4>
              <div className="hl360-water-row">
                <div>
                  <span className="hl360-water-label">Avg.7 days</span>
                  <strong>0/10-12 gl</strong>
                </div>
                <div className="hl360-water-icon" aria-hidden="true">
                  <span>&#128167;</span>
                </div>
              </div>
            </article>
          </div>

          <div className="hl360-content-grid__right">
            <div className="hl360-rewards-card">
              <img src="/images/gamification.png" alt="Earn rewards and points" />
              <p>Earn rewards and points</p>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}

export default DashboardHome;
