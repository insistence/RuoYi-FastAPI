/*
修改记录
23-09-19    张发勇        首次提交
24-02-01    张发勇        增加: >Today
*/

/* cx_datavsl */
DELETE FROM cx_datavsl WHERE cata='cx';
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Completed', 'EXP', '完成-绿色', '{"dataType":"int","rules":[{"exp":"value!=0","ret":{"color":"var(--cx-colorSuccess2)"}}]}');
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Emphasize', 'EXP', '强调',      '{"dataType":"any","rules":[{"ret":{"color":"var(--cx-colorPrimary4)"}}]}');
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Success',   'EXP', '成功',      '{"dataType":"any","rules":[{"ret":{"color":"var(--cx-colorSuccess2)"}}]}');
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Warning',   'EXP', '警告',      '{"dataType":"any","rules":[{"ret":{"color":"var(--cx-colorWarning2)"}}]}');
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', 'Danger',    'EXP', '危险',      '{"dataType":"any","rules":[{"ret":{"color":"var(--cx-colorDanger2)"}}]}');
INSERT INTO cx_datavsl(cata,sys,name,type,memo,params) VALUES('cx', '0', '>Today',    'EXP', '不能过今天','{"dataType":"Date","rules":[{"exp":"value<{today}","ret":{"color":"var(--cx-colorDanger2)"}},{"exp":"value>={today}&&(value<={today}+30)","ret":{"color":"var(--cx-colorWarning2)"}},{"ret":{"color":"var(--cx-colorSuccess2)"}}]}');
