/*
修改记录
23-09-19    张发勇        首次提交
*/

/* cx_syscache */
DELETE FROM cx_syscache where cata='cx';

INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_sysdef',   'id>0 ORDER BY disporder asc',                           NULL);
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_syscfg',   'sys=''0'' OR sys like ''%{_sys}%''',                    'namec,cata,memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_entity',   'id>0',                                                  'glmaj,glmin,log,form');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_plugin',   'sys=''0'' OR sys like ''%{_sys}%''',                    'cata,button');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_func',     'sys=''{_sys}'' ORDER BY disporder',                     'sys');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_urlmap',   'id>0',                                                  'memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_ruletab',  'id>0',                                                  'memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_procgrp',  'sys=''0'' OR sys=''{_sys}'' ORDER BY disporder',        'icon,glgrp');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_procs',    'sys=''0'' OR sys=''{_sys}'' ORDER BY disporder',        'icon');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_cmdtool',  'sys=''0'' OR sys=''{_sys}'' ORDER BY ord',              'cata,memo,ord');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_datafmt',  'sys=''0'' OR sys=''{_sys}''',                           'cata,memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_datavsl',  'sys=''0'' OR sys=''{_sys}''',                           'cata,memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_validator','id>0',                                                  'cata,memo');

-- 只缓存系统表(启动更快，至少要缓存系统表字段才能正常启动系统)
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_fld',      'tabname like''cx_%'' AND sys=''0'' ORDER BY tabname,disporder asc',                              'sys,memo');
INSERT INTO cx_syscache(cata,sys,tabname,exp,exfld) VALUES('cx', '0',  'cx_fldvalue', '(tabname like''cx_%'' AND sys=''0'') OR tabname like ''%public'' ORDER BY colname,disporder asc', NULL);
