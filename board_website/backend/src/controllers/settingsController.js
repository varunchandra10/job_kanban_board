const { db, patch } = require('../database/db');

exports.updateProfile = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    // Ensure profile row exists for this user
    let existing = db.prepare("select id from resume_profile where user_id=? limit 1").get(userId);
    let targetId;
    if (!existing) {
      const r = db.prepare("insert or ignore into resume_profile(user_id) values(?)").run(userId);
      existing = db.prepare("select id from resume_profile where user_id=? limit 1").get(userId);
      targetId = existing ? existing.id : Number(r.lastInsertRowid);
    } else {
      targetId = existing.id;
    }

    patch('resume_profile', targetId, req.body, userId);
    if (req.body.portfolio_slug !== undefined) {
      try {
        const cleanSlug = req.body.portfolio_slug ? String(req.body.portfolio_slug).trim().toLowerCase() : null;
        db.prepare("update users set portfolio_slug = ? where id = ?").run(cleanSlug, userId);
      } catch (_) {}
    }
    if (req.body.is_portfolio_public !== undefined) {
      try {
        const isPublic = req.body.is_portfolio_public ? 1 : 0;
        db.prepare("update users set is_portfolio_public = ? where id = ?").run(isPublic, userId);
      } catch (_) {}
    }
    if (req.body.portfolio_headline !== undefined) {
      try {
        db.prepare("update users set portfolio_headline = ? where id = ?").run(req.body.portfolio_headline || '', userId);
      } catch (_) {}
    }
    if (req.body.portfolio_bio !== undefined) {
      try {
        db.prepare("update users set portfolio_bio = ? where id = ?").run(req.body.portfolio_bio || '', userId);
      } catch (_) {}
    }
    if (req.body.streak_reminders_enabled !== undefined) {
      try {
        const enabled = req.body.streak_reminders_enabled ? 1 : 0;
        db.prepare("update users set streak_reminders_enabled = ? where id = ?").run(enabled, userId);
      } catch (_) {}
    }
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};

exports.createVersion = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    const { label, region } = req.body;
    const r = db.prepare('insert into resume_versions(label, region, user_id) values(?,?,?)').run(
      label || 'New version',
      region || '',
      userId
    );
    const created = db.prepare("select id,label,region,text,pdf_name,0 as has_pdf from resume_versions where id=?").get(Number(r.lastInsertRowid));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateVersion = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid resume version ID' });
    patch('resume_versions', id, req.body, userId);
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};

exports.deleteVersion = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid resume version ID' });
    db.prepare('update applications set resume_version_id=null where resume_version_id=? and user_id=?').run(id, userId);
    db.prepare('delete from resume_versions where id=? and user_id=?').run(id, userId);
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};

exports.getVersionPdf = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid resume version ID' });
    const r = db.prepare('select pdf_data from resume_versions where id=? and user_id=?').get(id, userId);
    if (!r || !r.pdf_data) {
      return res.status(404).json({ error: 'PDF not found' });
    }
    const dataStr = r.pdf_data.includes(',') ? r.pdf_data.split(',')[1] : r.pdf_data;
    const pdfBuffer = Buffer.from(dataStr, 'base64');
    if (!pdfBuffer.length) {
      return res.status(404).json({ error: 'PDF is empty' });
    }
    res.writeHead(200, {
      'content-type': 'application/pdf',
      'content-length': pdfBuffer.length
    });
    res.end(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

exports.updateSetting = (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });
    const key = req.params.key;
    const { value } = req.body;
    db.prepare('insert into settings(key, value, user_id) values(?,?,?) on conflict(key, user_id) do update set value=excluded.value').run(
      key,
      value,
      userId
    );
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};
