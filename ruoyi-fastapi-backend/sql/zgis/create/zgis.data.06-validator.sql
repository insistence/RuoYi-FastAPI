/*
修改记录
23-09-19    张发勇        首次提交
24-01-01    张发勇        增加 Filename
*/

/* cx_validator */
DELETE FROM cx_validator WHERE cata='cx';
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'ID',       '身份证',     '{"len":18}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Zip',      '邮政编码',   '{"pattern":"/^[1-9]\\\\d{5}$/"}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Cell',     '手机号',     '{"pattern":"/^0?(1[3-9])[0-9]{9}$/"}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'EMail',    '邮箱',       '{"pattern":"/^\\\\w[-\\\\w.+]*@([A-Za-z0-9][-A-Za-z0-9]+\\\\.)+[A-Za-z]{2,14}$/"}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'URL',      'URL',        '{"pattern":"/^((https|http|ftp|rtsp|mms)?:\\\\/\\\\/)[^\\\\s]+$/"}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Progress', '进度',       '{"min":0,"max":100}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Month',    '月份',       '{"min":1,"max":12}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Min0',     '最小值0',    '{"min":0}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Min1',     '最小值1',    '{"min":1}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Max100',   '最大值100',  '{"max":100}');
INSERT INTO cx_validator(cata,name,memo,params) VALUES('cx', 'Filename', '文件名',     '{"func":"cx.file.checkFilename","minlen":1}');
