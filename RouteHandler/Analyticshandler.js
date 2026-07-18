const express = require('express');
const axios = require('axios');
const router = express.Router();
const Analytics = require('../model/Analytics');
const { protect } = require('./AdminLoginHandeler');

// ── IP → country lookup (server-side, avoids browser CORS/403 on ipapi.co) ──
const geoCache = new Map(); // ip -> { country, code, at }
const GEO_CACHE_TTL = 24 * 60 * 60 * 1000; // 1 day

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return fwd.split(',')[0].trim();
  return req.ip;
}

async function getCountryForIp(ip) {
  if (!ip || ip === '::1' || ip === '127.0.0.1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
    return { country: 'Unknown', code: 'XX' };
  }

  const cached = geoCache.get(ip);
  if (cached && Date.now() - cached.at < GEO_CACHE_TTL) {
    return { country: cached.country, code: cached.code };
  }

  try {
    const { data } = await axios.get(`https://ipapi.co/${ip}/json/`, { timeout: 3000 });
    const result = {
      country: data.country_name || 'Unknown',
      code: data.country_code || 'XX',
    };
    geoCache.set(ip, { ...result, at: Date.now() });
    return result;
  } catch {
    return { country: 'Unknown', code: 'XX' };
  }
}

// ── POST /analytics/visit  (public) ─────────────────────────────
router.post('/visit', async (req, res) => {
  try {
    const { page, sessionId } = req.body;
    if (!page || !sessionId) return res.status(400).json({ message: 'Missing fields' });
    if (page.startsWith('/admin')) return res.json({ ok: true });

    const { country, code: countryCode } = await getCountryForIp(getClientIp(req));

    await Analytics.create({
      type: 'visit',
      page,
      sessionId,
      country,
      countryCode,
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /analytics/section  (public, also accepts sendBeacon) ───
router.post('/section', async (req, res) => {
  try {
    const { section, duration, sessionId } = req.body;
    if (!section || !sessionId || !duration) return res.json({ ok: true });
    if (section.startsWith('/admin')) return res.json({ ok: true });

    await Analytics.create({
      type: 'section',
      section,
      duration: Math.min(Math.round(duration), 7200),
      sessionId,
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /analytics/overview  (admin) ─────────────────────────────
router.get('/overview', protect, async (req, res) => {
  try {
    const { from, to } = buildRange(req.query);
    const filter = { type: 'visit', createdAt: { $gte: from, $lte: to } };

    const [sessions, countries, topPages, totalPageViews] = await Promise.all([
      // unique visitors = distinct sessionIds
      Analytics.distinct('sessionId', filter),
      Analytics.distinct('country', filter),
      Analytics.aggregate([
        { $match: filter },
        { $group: { _id: '$page', sessions: { $addToSet: '$sessionId' } } },
        { $project: { visitors: { $size: '$sessions' } } },
        { $sort: { visitors: -1 } },
        { $limit: 1 },
      ]),
      Analytics.countDocuments(filter),
    ]);

    res.json({
      uniqueVisitors:  sessions.length,
      totalPageViews,
      uniqueCountries: countries.filter(c => c && c !== 'Unknown').length,
      topPage:         topPages[0]?._id || '/',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /analytics/countries  (admin) ────────────────────────────
router.get('/countries', protect, async (req, res) => {
  try {
    const { from, to } = buildRange(req.query);
    const data = await Analytics.aggregate([
      { $match: { type: 'visit', createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$country', countryCode: { $first: '$countryCode' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /analytics/pages  (admin) ────────────────────────────────
router.get('/pages', protect, async (req, res) => {
  try {
    const { from, to } = buildRange(req.query);

    // Count unique visitors (sessions) per page — one user counts once per page
    const data = await Analytics.aggregate([
      { $match: { type: 'visit', createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$page', sessionSet: { $addToSet: '$sessionId' }, pageViews: { $sum: 1 } } },
      { $project: { visitors: { $size: '$sessionSet' }, pageViews: 1 } },
      { $sort: { visitors: -1 } },
    ]);

    // Total unique visitors across the whole site (a session that hit 3 pages counts once)
    const allSessions = await Analytics.distinct('sessionId', {
      type: 'visit', createdAt: { $gte: from, $lte: to },
    });
    const totalUnique = allSessions.length || 1;

    res.json(data.map(d => ({
      _id:       d._id,
      visitors:  d.visitors,
      pageViews: d.pageViews,
      pct:       +((d.visitors / totalUnique) * 100).toFixed(1),
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /analytics/sections  (admin) ─────────────────────────────
router.get('/sections', protect, async (req, res) => {
  try {
    const { from, to } = buildRange(req.query);
    const data = await Analytics.aggregate([
      { $match: { type: 'section', createdAt: { $gte: from, $lte: to } } },
      { $group: {
        _id: '$section',
        sessions:      { $sum: 1 },
        totalDuration: { $sum: '$duration' },
        avgDuration:   { $avg: '$duration' },
      }},
      { $sort: { totalDuration: -1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── helper ───────────────────────────────────────────────────────
function buildRange(query) {
  const now = new Date();
  let from, to;

  if (query.from && query.to) {
    from = new Date(query.from);
    to   = new Date(query.to);
    to.setHours(23, 59, 59, 999);
  } else if (query.range === 'today') {
    from = new Date(now); from.setHours(0, 0, 0, 0);
    to   = new Date(now); to.setHours(23, 59, 59, 999);
  } else if (query.range === '7d') {
    from = new Date(now - 7 * 864e5);
    to   = new Date(now);
  } else {
    from = new Date(now - 30 * 864e5);
    to   = new Date(now);
  }
  return { from, to };
}

module.exports = router;
