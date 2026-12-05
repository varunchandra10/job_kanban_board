const { db, patch, move, getState, encryptCredential, decryptCredential, runInTransaction } = require('../database/db');
const { storageService } = require('../services/storageService');
const config = require('../config');

function getEffectiveUserId(req) {
  return req.user?.id || null;
}

exports.getState = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) {
      return res.json({
        apps: [],
        companies: [],
        roles: [],
        profile: null,
        versions: [],
        settings: {}
      });
    }
    res.json(getState(userId));
  } catch (err) {
    next(err);
  }
};

exports.getActivity = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.json([]);
    const appId = parseInt(req.params.id, 10);
    const app = db.prepare("select id from applications where id=? and user_id=?").get(appId, userId);
    if (!app) return res.status(404).json({ error: 'Application not found' });

    const logs = db.prepare('select * from activity_log where app_id=? and user_id=? order by id desc').all(appId, userId);
    res.json(logs);
  } catch (err) {
    next(err);
  }
};

exports.addActivity = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.status(401).json({ error: 'Please log in' });
    const b = req.body;
    const appId = parseInt(b.app_id, 10);
    const app = db.prepare('select id from applications where id=? and user_id=?').get(appId, userId);
    if (!app) {
      return res.status(404).json({ error: 'Application not found or unauthorized' });
    }
    db.prepare("insert into activity_log(app_id, type, detail, ts, user_id) values(?,?,?,coalesce(?,datetime('now')),?)").run(
      appId,
      b.type || 'stage_change',
      b.detail || '',
      b.ts || null,
      userId
    );
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};

exports.createApplication = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.status(401).json({ error: 'Please log in to add applications', loggedOut: true });
    const b = { ...(req.body || {}) };
    delete b.user_id;
    delete b.id;
    delete b.position;

    const targetStage = b.stage || 'Applied';
    const cat = b.category || 'Industry';
    const portalPass = b.portal_pass ? encryptCredential(b.portal_pass) : '';

    // Shift existing cards in targetStage down by 1 so the newly applied card is placed at position 0 (top of the stack)
    runInTransaction(() => {
      db.prepare("update applications set position = position + 1 where stage=? and user_id=?").run(targetStage, userId);
    });

    const r = db.prepare("insert into applications(company,role,country,city,date_applied,stage,position,category,portal_url,portal_user,portal_pass,portal_notes,custom_tags,user_id) values(?,?,?,?,?,?,0,?,?,?,?,?,?,?)")
      .run(b.company, b.role || '', b.country || '', b.city || '', b.date_applied || '', targetStage, cat, b.portal_url || '', b.portal_user || '', portalPass, b.portal_notes || '', b.custom_tags || '', userId);

    const id = Number(r.lastInsertRowid);
    if (targetStage === 'Interviewing' && !b.interview_date) {
      b.interview_date = new Date().toISOString().slice(0, 10);
    }
    patch('applications', id, b, userId);

    if (b.stage && b.stage !== targetStage) {
      move(id, b.stage, null, userId);
    }
    if (b.role) {
      db.prepare("insert or ignore into roles(name, user_id) values(?,?)").run(b.role, userId);
    }
    db.prepare("insert into activity_log(app_id, type, detail, user_id) values(?, 'created', ?, ?)").run(
      id,
      `Application submitted for ${b.role || 'role'} at ${b.company}`,
      userId
    );

    const created = db.prepare('select * from applications where id=? and user_id=?').get(id, userId);
    if (created && created.portal_pass) {
      created.portal_pass = decryptCredential(created.portal_pass);
    }
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

exports.updateApplication = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.status(401).json({ error: 'Please log in' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid application ID' });
    const b = { ...(req.body || {}) };
    delete b.user_id;
    delete b.id;
    if (b.stage) {
      move(id, b.stage, null, userId);
      if (b.stage === 'Interviewing' && !b.interview_date) {
        delete b.interview_date;
      }
    }
    patch('applications', id, b, userId);
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};

exports.deleteApplication = async (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.status(401).json({ error: 'Please log in' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid application ID' });

    const userCondition = userId === 'default_user' ? '(user_id = ? OR user_id IS NULL)' : 'user_id = ?';
    const app = db.prepare(`SELECT id, stage, resume_path, cover_letter_path FROM applications WHERE id = ? AND ${userCondition}`).get(id, userId);

    if (!app) {
      return res.json({ ok: 1, deleted: false });
    }

    // Phase 1: Clean up physical and/or cloud documents attached to the application (including Google Drive)
    const headers = req.headers || {};
    const userAccessToken = headers['x-google-access-token'] || (headers['authorization']?.startsWith('Bearer ya29.') ? headers['authorization'].slice(7) : null);
    let userRefreshToken = null;
    if (userId && userId !== 'default_user') {
      try {
        const u = db.prepare('SELECT google_refresh_token FROM users WHERE id = ?').get(userId);
        if (u && u.google_refresh_token) userRefreshToken = u.google_refresh_token.trim();
      } catch (_) {}
    }

    const filePaths = [app.resume_path, app.cover_letter_path].filter(Boolean);
    for (const filePath of filePaths) {
      try {
        await storageService.deleteFile(filePath, userAccessToken, userRefreshToken);
      } catch (fileErr) {
        console.warn(`[Application Cleanup] Warning deleting file for app ${id}:`, fileErr.message);
      }
    }

    // Phase 2: Atomically cascade delete all related database records and re-normalize stage positions
    try {
      runInTransaction(() => {
        db.prepare(`DELETE FROM document_files WHERE app_id = ? AND ${userCondition}`).run(id, userId);
        db.prepare(`DELETE FROM activity_log WHERE app_id = ? AND ${userCondition}`).run(id, userId);
        db.prepare(`DELETE FROM applications WHERE id = ? AND ${userCondition}`).run(id, userId);

        // Re-normalize positions of remaining cards in the stage to eliminate position gaps
        if (app.stage) {
          const remaining = db.prepare(`SELECT id FROM applications WHERE stage = ? AND ${userCondition} ORDER BY position ASC, id DESC`).all(app.stage, userId);
          const updatePosStmt = db.prepare(`UPDATE applications SET position = ? WHERE id = ? AND ${userCondition}`);
          remaining.forEach((r, idx) => updatePosStmt.run(idx, r.id, userId));
        }
      });
    } catch (dbErr) {
      console.error(`[Application Cleanup] Database transaction error for app ${id}:`, dbErr.message);
      throw dbErr;
    }

    res.json({ ok: 1, deleted: true });
  } catch (err) {
    next(err);
  }
};

exports.moveApplication = (req, res, next) => {
  try {
    const userId = getEffectiveUserId(req);
    if (!userId) return res.status(401).json({ error: 'Please log in' });
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'Invalid application ID' });
    const { stage, before } = req.body;
    move(id, stage, before, userId);
    res.json({ ok: 1 });
  } catch (err) {
    next(err);
  }
};
