CREATE TABLE IF NOT EXISTS project_seats (
 id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 invite_hash TEXT UNIQUE, expires INTEGER NOT NULL,
 member TEXT REFERENCES tutor_users(id), alias TEXT, UNIQUE(project,member)
);
CREATE INDEX IF NOT EXISTS project_seats_member ON project_seats(member);
CREATE TABLE IF NOT EXISTS project_sections (
 id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 contributor TEXT NOT NULL REFERENCES tutor_users(id), alias TEXT NOT NULL,
 title TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
 decided INTEGER, revision INTEGER
);
CREATE INDEX IF NOT EXISTS project_sections_log ON project_sections(project,created);
CREATE TRIGGER IF NOT EXISTS project_close_invites AFTER UPDATE OF status,kind,is_text ON community_materials
 WHEN NEW.status!='draft' OR NEW.kind!='project' OR NEW.is_text=1 BEGIN
 DELETE FROM project_seats WHERE project=NEW.id AND member IS NULL;
END;
CREATE TRIGGER IF NOT EXISTS project_leave AFTER DELETE ON project_seats WHEN OLD.member IS NOT NULL BEGIN
 DELETE FROM project_sections WHERE project=OLD.project AND contributor=OLD.member AND status='pending';
END;
CREATE TRIGGER IF NOT EXISTS project_append AFTER UPDATE OF status ON project_sections
 WHEN NEW.status='accepted' AND OLD.status='pending' BEGIN
 UPDATE community_materials SET content=json_insert(content,'$[#]',json_object('title',NEW.title,'body',NEW.body)),
 revision=revision+1,updated_at=NEW.decided WHERE id=NEW.project AND revision=NEW.revision-1 AND status='draft';
END;
CREATE TABLE IF NOT EXISTS contest_entries (
 month TEXT NOT NULL, project TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 owner TEXT NOT NULL REFERENCES tutor_users(id), revision INTEGER NOT NULL, created INTEGER NOT NULL,
 PRIMARY KEY(month,project), UNIQUE(month,owner)
);
CREATE TABLE IF NOT EXISTS contest_votes (
 month TEXT NOT NULL, project TEXT NOT NULL, voter TEXT NOT NULL REFERENCES tutor_users(id),
 PRIMARY KEY(month,voter), FOREIGN KEY(month,project) REFERENCES contest_entries(month,project) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS contest_by_project ON contest_votes(month,project);
CREATE INDEX IF NOT EXISTS contest_project ON contest_entries(project);
CREATE TRIGGER IF NOT EXISTS contest_withdraw_on_edit AFTER UPDATE OF status,revision ON community_materials
 WHEN NEW.status!='published' OR NEW.revision!=OLD.revision BEGIN
 DELETE FROM contest_entries WHERE project=NEW.id;
END;
