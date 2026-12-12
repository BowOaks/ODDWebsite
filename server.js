const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'ondifferentdimensions@gmail.com';

// In-memory store for contact form submissions (migrated from config.php)
const contactMessages = [];

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Contact form endpoint (replaces PHP mailer using config.php recipient)
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  if (!message || !String(message).trim()) {
    return res.status(400).json({ ok: false, error: 'Please enter a message.' });
  }

  const entry = {
    id: contactMessages.length + 1,
    to: CONTACT_EMAIL,
    name: String(name).trim(),
    email: String(email).trim(),
    subject: subject ? String(subject).trim() : '(No subject)',
    message: String(message).trim(),
    receivedAt: new Date().toISOString()
  };

  contactMessages.push(entry);
  console.log(`[Contact] Message #${entry.id} for ${CONTACT_EMAIL} from ${entry.name} <${entry.email}>`);

  return res.json({
    ok: true,
    message: 'Message sent! We will reach out to you soon.'
  });
});

// Serve static HTML, CSS, JS, and images from project root
app.use(express.static(path.join(__dirname), {
  extensions: ['html']
}));

// Fallback to index.html for root or unknown page paths
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`O.D.D SOCIETY server running at http://${HOST}:${PORT}`);
});
