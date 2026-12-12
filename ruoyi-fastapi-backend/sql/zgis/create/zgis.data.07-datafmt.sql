/*
修改记录
23-09-19      张发勇          首次提交
24-01-15      张发勇          增加 DatetimeTime
*/

/*
重要说明:
dir-ymd   在富文本上载图片，视频的时候，必须要!!!
*/

/* cx_datafmt */
DELETE FROM cx_datafmt WHERE cata='cx';
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Date',         'Date',     '年-月-日',        '{"format":"%yyyy-%mm-%dd"}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Datetime',     'Datetime', '年-月-日 时:分',  '{"format":"%yyyy-%mm-%dd %hh:%ii"}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'DatetimeTime', 'Datetime', '时:分',           '{"format":"%hh:%ii"}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Time',         'Time',     '时:分',           '{"format":"%hh:%ii"}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Currency',     'Currency', '*,***.**',        '{"thousand":1,"scale":2,"align":"right"}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Filelen',      'Filelen',  '文件大小',        '{}');
INSERT INTO cx_datafmt(cata,sys,name,type,memo,params) VALUES('cx', '0', 'dir-ymd',      'Date',     'yyyy/mm/dd/目录', '{"format":"%yyyy/%mm/%dd/"}');
