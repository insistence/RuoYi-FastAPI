CREATE TRIGGER cx_organBD BEFORE DELETE ON cx_organ FOR EACH ROW
BEGIN
  DELETE FROM cx_userdep WHERE organid=OLD.id;
  DELETE FROM cx_depadm  WHERE id0=OLD.id;
END/**/


CREATE TRIGGER cx_userAI AFTER INSERT ON cx_user FOR EACH ROW
BEGIN
  DECLARE _organname CHAR(64);
  DECLARE _defpsw    CHAR(64) DEFAULT NULL;

  SELECT namec INTO _organname FROM cx_organ  WHERE id=NEW.glid;
  SELECT value INTO _defpsw    FROM cx_syscfg WHERE no='DefPsw';

  IF _defpsw IS NULL THEN
    SET _defpsw='W9YDMCv0sIA7stOkxEfqCA==';   -- zbcx@15!
  END IF;

  INSERT INTO cx_sysuser(id,no,name,password) VALUES(NEW.id,NEW.no,NEW.name,_defpsw);
  INSERT INTO cx_userdep(userid,organid,username,organname) VALUES(NEW.id,NEW.glid,NEW.name,_organname);
END/**/

CREATE TRIGGER cx_userAU AFTER UPDATE ON cx_user FOR EACH ROW
BEGIN
  DECLARE _defpsw    CHAR(64) DEFAULT NULL;

  IF OLD.state=0 AND NEW.state=1 THEN
    UPDATE cx_sysuser SET password='state=1' WHERE id=OLD.id;
  ELSEIF OLD.state=1 AND NEW.state=0 THEN
    SELECT value INTO _defpsw FROM cx_syscfg WHERE no='DefPsw';
    IF _defpsw IS NULL THEN
      SET _defpsw='W9YDMCv0sIA7stOkxEfqCA==';   -- zbcx@15!
    END IF;
    UPDATE cx_sysuser SET password=_defpsw WHERE id=OLD.id;
  END IF;
  IF NEW.name != OLD.name OR NEW.no != OLD.name THEN
    UPDATE cx_sysuser SET no=NEW.no,name=NEW.name WHERE id=OLD.id;
    UPDATE cx_userdep SET username=NEW.name WHERE userid=OLD.id;
  END IF;
END/**/

CREATE TRIGGER cx_userBD BEFORE DELETE ON cx_user FOR EACH ROW
BEGIN
  DELETE FROM cx_userdep   WHERE userid=OLD.id;
  DELETE FROM cx_userrole  WHERE userid=OLD.id;
  DELETE FROM cx_usergroup WHERE userid=OLD.id;
  DELETE FROM cx_depadm    WHERE userid=OLD.id;
  DELETE FROM cx_userhabit WHERE userid=OLD.id;
END/**/

CREATE TRIGGER cx_userAD AFTER DELETE ON cx_user FOR EACH ROW
BEGIN
  DELETE FROM cx_sysuser WHERE id=OLD.id;
END/**/


CREATE TRIGGER cx_sysroleBD BEFORE DELETE ON cx_sysrole FOR EACH ROW
BEGIN
  DELETE FROM cx_userrole   WHERE roleid=OLD.id;
  DELETE FROM cx_sysroleobj WHERE roleid=OLD.id;
END/**/


CREATE TRIGGER cx_sysroleAU AFTER UPDATE ON cx_sysrole FOR EACH ROW
BEGIN
  IF NEW.vry != OLD.vry THEN
    UPDATE cx_userrole SET vry=NEW.vry WHERE roleid=NEW.id;
  END IF;
END/**/


CREATE TRIGGER cx_sysgroupBD BEFORE DELETE ON cx_sysgroup FOR EACH ROW
BEGIN
  DELETE FROM cx_usergroup WHERE groupid=OLD.id;
END/**/


CREATE TRIGGER cx_updateBU BEFORE UPDATE ON cx_update FOR EACH ROW
BEGIN
  IF OLD.version != NEW.version THEN
    INSERT INTO cx_update_his(no,name,version,minversion,time,build,url,len,count,starttime,endtime,detail,intro,memo) VALUES (OLD.no,OLD.name,OLD.version,OLD.minversion,OLD.time,OLD.build,OLD.url,OLD.len,OLD.count,OLD.starttime,OLD.endtime,OLD.detail,OLD.intro,OLD.memo);
    SET NEW.time = NOW();
  END IF;
END/**/


CREATE TRIGGER cx_organBU BEFORE UPDATE ON cx_organ FOR EACH ROW
BEGIN
  DECLARE _code   VARCHAR(32) DEFAULT NULL;
  DECLARE changed TINYINT DEFAULT 0;

  IF OLD.code != NEW.code THEN
    SET _code = NEW.code;
    SET changed = 1;
  END IF;

  IF changed = 1 THEN
    UPDATE cx_userdep SET organname = _code WHERE organid=OLD.id;
  END IF;
END/**/
