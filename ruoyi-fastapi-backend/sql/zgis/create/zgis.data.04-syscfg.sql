/*
修改记录
23-09-19    张发勇        首次提交
*/

/*
重要说明!!!
支持富文本编辑的时候，必须设置 SysUrl
*/

/** 以下部分根据实际情况配置 */

/* cx_syscfg */
DELETE FROM cx_syscfg where cata='cx';

INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'BaseDbVer',     '基础数据库版本',   NULL,                           '4.6.240501');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'AppDbVer',      '应用数据库版本',   NULL,                           '1.0.240501');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'SvrVer',        '服务版本',         NULL,                          '21-08-10');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'CxWebVer',      'WebCx版本',        NULL,                         '21-08-10');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'dbVersion',     '客户端缓存版本',   '与前端版本不同时会自动清理缓存',     '1.0');

INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'svr',   'AuthEtt',       '启用实体操作授权',   NULL,                 '0');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'svr',   'DefPsw',        '默认密码',         'zbcx@15!',           'W9YDMCv0sIA7stOkxEfqCA=='); -- 密码的MD5码，OA MD5成
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'svr',   'enKey',         '加密字符串',       '传输加密字符串,8位',     'zbcxEncrypt');                   -- 登录的加密串, OA 密码生成
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'svr',   'UploadTypes',   '上载文件类型',      NULL,                 'txt,doc,docx,ppt,pptx,xls,xlsx,pdf,png,jpg,jpeg,bmp,tif,gif,3gp,avi,asf,asx,flv,mov,mpg,mp4,ogg,webm,wmv,mp3,wav,zip,rar,shp,xml');

INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'DocTypes',      '文档格式',         NULL,                 'TXT,DOC,DOCX,PPT,PPTX,XLS,XLSX,PDF');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'ImgTypes',      '图片格式',         NULL,                 'PNG,JPG,JPEG,BMP,TIF,GIF');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'VideoTypes',    '视频格式',         NULL,                 '3GP,AVI,ASF,ASX,FLV,MOV,MPG,MP4,OGG,WEBM,WMV');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'AudioTypes',    '音频格式',         NULL,                 'MP3,WAV');
INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'EditTypes',     '文件编辑',         '文件编辑白名单',        'txt');
insert into cx_syscfg(cata,sys,no,namec,value,memo) values('cx', '0',     'dialogUiCfg',   '对话框c插件配置',   '{"pos":{"top":0.5,"left":0.5}}',    '覆盖:runPlug运行参数> plugin表定义> 该定义');

-- 如果需要支持富文本上传图片、视频等，必须配置该参数
-- DELETE FROM cx_syscfg WHERE no='SysUrl';
-- INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', '0',     'SysUrl',        '系统URL',          NULL,                 'http://101.43.207.239:8020/oa4/');



/**********************************
 cx_sysdef 系统定义
**********************************/
DELETE FROM cx_sysdef;
INSERT INTO cx_sysdef(sys,namec) VALUES('11',  '武汉智博创享');


/**********************************
 cx_organ和cx_user (默认超级管理员数据)
 默认密码改为  zbcx@15!
**********************************/
DELETE FROM cx_organ;
INSERT INTO cx_organ(glid,code,namec)values(0, 'ZBCX', '武汉智博创享');

DELETE FROM cx_user;
INSERT INTO cx_user(glid,creator,no,name) VALUES((SELECT id FROM cx_organ WHERE glid=0), 0, 'admin', '超级管理员');
update cx_sysuser set password= 'JdVa0oOqQAr0ZMdtcTwHrQ==' where no='admin';

/**********************************
 cx_smsconfig  模版的签名根据实际情况修改
**********************************/
DELETE FROM cx_smsconfig;
INSERT INTO cx_smsconfig( no, name, signname, template, params, type, memo) VALUES('code_register', '注册验证码', '中国东盟人博会秘书处', 'SMS_462035670', 'code', '1', '亲爱的用户： 您好！ 您的短信验证码是：${code} 。5分钟内有效。');
