
/*
修改记录
24-01-01    张发勇        首次提交
*/

/* cx_resval */
DELETE FROM cx_cmdtool WHERE node='DocDir'/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocDir',  NULL, '增加',     NULL, 1,  'DocDirAdd',   'cx-fi ic-add',           '!disabled&&addable',    NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocDir',  NULL, '修改',     NULL, 2,  'DocDirUpd',   'cx-fi ic-edit',          '!disabled&&editable',   NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocDir',  NULL, '删除',     NULL, 3,  'DocDirDel',   'cx-fi ic-delete',        '!disabled&&removable',  NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/

DELETE FROM cx_cmdtool WHERE node='FileDir'/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'FileDir', NULL, '增加',     NULL, 1,  'DirAdd',      'cx-fi ic-add',           '!disabled&&addable',    NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'FileDir', NULL, '修改',     NULL, 2,  'DirUpd',      'cx-fi ic-edit',          '!disabled&&editable',   NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'FileDir', NULL, '删除',     NULL, 3,  'DirDel',      'cx-fi ic-delete',        '!disabled&&removable',  NULL,           'rmenu', '{"curNode":"{curNode}","context":"{context}"}', NULL)/**/

DELETE FROM cx_cmdtool WHERE node='DocFile'/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocFile', NULL, '预览',     NULL, 1,  'FileView',    'cx-fi ic-see',           NULL,                    'downloadable', 'rmenu', '{"data":{"src":"{values}.urlStream","filetype":"{values}.type","title":"{curNode}.title"}}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocFile', NULL, '下载',     NULL, 2,  'DocDownload', 'cx-fi ic-cloudDownload', NULL,                    'downloadable', 'rmenu', '{"att":"{curNode}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocFile', NULL, '编辑',     NULL, 11, 'DocUpd',      'cx-fi ic-edit',          NULL,                    'editable',     'rmenu', '{"att":"{curNode}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'DocFile', NULL, '删除',     NULL, 12, 'DocDel',      'cx-fi ic-delete',        NULL,                    'removable',    'rmenu', '{"att":"{curNode}","context":"{context}"}', '{"button":{"type":"warning"}}')/**/

DELETE FROM cx_cmdtool WHERE node='File'/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'File',    NULL, '预览',     NULL, 1,  'FileView',    'cx-fi ic-see', NULL,                              'downloadable', 'rmenu', '{"data":{"src":"{values}.urlStream","filetype":"{values}.type","title":"{curNode}.name"}}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'File',    NULL, '下载',     NULL, 2,  'FileDownload','cx-fi ic-cloudDownload', NULL,                    'downloadable', 'rmenu', '{"att":"{curNode}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'File',    NULL, '编辑',     NULL, 11, 'FileUpd',     'cx-fi ic-edit',          NULL,                    'editable',     'rmenu', '{"att":"{curNode}","context":"{context}"}', NULL)/**/
INSERT INTO cx_cmdtool(sys,node,name,namec,grp,ord,plugin,icon,disp,enable,target,params,uicfg) VALUES(0, 'File',    NULL, '删除',     NULL, 12, 'FileDel',     'cx-fi ic-delete',        NULL,                    'removable',    'rmenu', '{"att":"{curNode}","context":"{context}"}', '{"button":{"type":"warning"}}')/**/
