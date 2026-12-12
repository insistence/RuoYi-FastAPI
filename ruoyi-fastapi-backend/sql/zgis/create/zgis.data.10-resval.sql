/*
修改记录
23-09-24    张发勇        首次提交
24-01-01    张发勇        增加 cx.dc.FileDirValues,cx.dc.FileValues
*/

/* cx_resval */
DELETE FROM cx_resval WHERE cata='cx'/**/
INSERT INTO cx_resval(sys,cata,type,memo,flds) VALUES(11, 'cx', 'cx.dc.DocDirValues',  '文档目录', 'disabled,addable,removable,editable')/**/
INSERT INTO cx_resval(sys,cata,type,memo,flds) VALUES(11, 'cx', 'cx.dc.FileDirValues', '文件目录', 'disabled,addable,removable,editable')/**/
INSERT INTO cx_resval(sys,cata,type,memo,flds) VALUES(11, 'cx', 'cx.dc.DocFileValues', '文档文件', 'uploadable,removable,editable,downloadable,sharable,isImage,isVideo,isAudio,type,urlDownload,urlStream')/**/
INSERT INTO cx_resval(sys,cata,type,memo,flds) VALUES(11, 'cx', 'cx.dc.FileValues',    '文件',     'uploadable,removable,editable,downloadable,sharable,isImage,isVideo,isAudio,type,urlDownload,urlStream')/**/

