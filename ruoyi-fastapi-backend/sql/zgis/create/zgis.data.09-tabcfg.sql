/*
修改记录
23-09-19    张发勇        首次提交
23-09-28    张发勇        增加问题反馈（QA-Sub, QA-Man）
24-01-01    张发勇        增加 DocFile,DocRecyb
*/

/* cx_tabcfg */


/* -- 问题反馈 -- */

DELETE FROM cx_tabcfg WHERE cata='cx';
INSERT INTO cx_tabcfg (sys,cata,name,memo,tab,disp,hide,exp,noexp,rang,norang,flds,params,value,plugs,visual,nocol) VALUES ('11', 'cx', 'QA-Sub',   '问题反馈',      'cx_feedback', 'rq,title,state,replyname,solution', 'content', 'title', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO cx_tabcfg (sys,cata,name,memo,tab,disp,hide,exp,noexp,rang,norang,flds,params,value,plugs,visual,nocol) VALUES ('11', 'cx', 'QA-Man',   '问题反馈处理',  'cx_feedback', 'rq,username,title,state,username,solution',    'content', 'title', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

INSERT INTO cx_tabcfg (sys,cata,name,memo,tab,disp,hide,exp,noexp,rang,norang,flds,params,value,plugs,visual,nocol) VALUES ('11', 'cx', 'DocFile',  '文档列表',      'cx_media',    'title,filelength,memo,uperson,udate', NULL, NULL, NULL, NULL, NULL, '[{"colname":"title","width":400},{"colname":"memo","sortable":false},{"colname":"filelength","sortable":"custom"}]', NULL, 'cx.dc.DocFileValues', 'DocFile', NULL, NULL);
INSERT INTO cx_tabcfg (sys,cata,name,memo,tab,disp,hide,exp,noexp,rang,norang,flds,params,value,plugs,visual,nocol) VALUES ('11', 'cx', 'DocRecyb', '文档回收站列表','cx_media',    'title,filelength,memo,dperson,ddate', NULL, NULL, NULL, NULL, NULL, '[{"colname":"title","width":400},{"colname":"memo","sortable":false},{"colname":"filelength","sortable":"custom"},{"colname":"dperson","ref":"uperson","title":"删除人","disporder":30},{"colname":"ddate","ref":"udate","title":"删除日期","disporder":31}]', NULL, NULL, NULL, NULL, NULL);
