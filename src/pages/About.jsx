export default function About({ dataTools }) {
  return (
    <div className="page about">
      <h1>About Liwa Live</h1>
      <p className="lead">
        Liwa Live helps visitors discover the sellers and artisans at Liwa International Festival (Tal Moreeb, Liwa,
        11 Dec 2026 – 2 Jan 2027) and keep that connection after the festival ends.
      </p>

      <section className="card">
        <h2>The problem</h2>
        <ul>
          <li>Sellers have a short window: a few weeks of exposure, then visitors go home.</li>
          <li>Visitors don't know what's inside each tent, or when demonstrations happen.</li>
          <li>Once visitors leave, the connection is lost. There's no easy way to reorder or find the maker again.</li>
        </ul>
      </section>

      <section className="card">
        <h2>How it works</h2>
        <h3>For sellers</h3>
        <ol>
          <li>Register a booth in minutes: name (English and Arabic), category, products and prices, photos, optional 360° photo and video.</li>
          <li>Tap the map to place the booth and add WhatsApp or Instagram.</li>
          <li>Print the booth QR card. Every scan is counted as “found via Liwa Live”.</li>
          <li>List demonstrations so visitors know when to come.</li>
        </ol>
        <h3>For visitors</h3>
        <ol>
          <li>Search and browse booths by category or product, or explore the map.</li>
          <li>See what's happening now and up next.</li>
          <li>Save booths. After the festival, message or reorder straight from Saved.</li>
        </ol>
      </section>

      <section className="card">
        <h2>What exists, and how we differ</h2>
        <ul>
          <li>
            <b>The official Liwa festival app</b> handles bookings and camping, not discovery of individual sellers.
          </li>
          <li>
            <b>General maps</b> show the festival site, not what's inside each tent or when demonstrations happen.
          </li>
          <li>
            <b>Liwa Live</b> turns temporary festival exposure into lasting connections: saved booths, persistent seller
            profiles with WhatsApp contact and reorder, and per-booth QR codes that measure discovery.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>Prototype status</h2>
        <p>
          <b>Working now:</b> seller onboarding, festival map, booth pages with photos, 360° view and video, demonstrations
          (happening now / up next), saved booths, WhatsApp and Instagram contact, booth QR codes with printable cards, and QR
          visit counting.
        </p>
        <p>
          <b>Honest limits:</b> data is stored on this device. A shared online database and real 3D booth capture are next.
          Counters only reflect this device.
        </p>
        <p>
          <b>Planned:</b>
        </p>
        <ul>
          <li>Shared online database so every visitor sees every booth</li>
          <li>Cross-device analytics for sellers (QR visits, saves, WhatsApp clicks)</li>
          <li>3D booth models from a phone video (via a capture tool, embedded viewer)</li>
          <li>Full Arabic interface</li>
        </ul>
      </section>

      <section className="card">
        <h2>Team</h2>
        <p>
          <b>Team CyberSound</b> · Tatweer Hackathon Edition 2 · Community track · Al Dhafra
        </p>
      </section>

      <section className="data-tools">
        <h3>Prototype data</h3>
        <div className="row gap wrap">
          <button className="btn" onClick={dataTools.loadDemo}>
            Load demo data
          </button>
          <button className="btn danger-ghost" onClick={dataTools.clear}>
            Clear all data
          </button>
        </div>
        <p className="muted small">Map data © OpenStreetMap contributors. 360° viewer: Pannellum.</p>
      </section>
    </div>
  );
}
