/* 可能多余的字段
   entity: from
   sysuser: vrytime,vrycode,imei
   sysroleobj: opertype

*/



DELETE FROM cx_entity where major=99 AND minor>=1 AND minor< 60;

/* 基础 */
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysdef',     '子系统',     1, 99, 1,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_syscfg',     '系统配置',   1, 99, 2,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_syscache',   '系统缓存',   1, 99, 3,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_entity',     '实体',       1, 99, 4,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_fld',        '字段',       1, 99, 5,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_fldvalue',   '字段值',     1, 99, 6,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_datafmt',    '数据格式',   1, 99, 7,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_plugin',     '插件',       1, 99, 8,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_datavsl',    '数据可视化', 1, 99, 9,  99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_func',       '功能',       1, 99, 10, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_tabcfg',     '表格配置',   1, 99, 11, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_organ',      '组织机构',   1, 99, 12, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_user',       '用户',       1, 99, 13, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysuser',    '系统用户',   1, 99, 14, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysrole',    '角色',       1, 99, 15, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_userrole',   '用户角色',   1, 99, 16, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_userdep',    '用户部门',   1, 99, 17, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysroleobj', '角色对象',   1, 99, 18, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_depadm',     '部门管理',   1, 99, 19, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_docdir',     '文档目录',   1, 99, 20, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_docdirtmpl', '目录模板',   1, 99, 21, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_train',      '培训材料',   1, 99, 22, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_validator',  '数据验证',   1, 99, 23, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_feedback',   '问题反馈',   1, 99, 24, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_resval',     '资源值',     1, 99, 25, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_update',     '系统更新',   1, 99, 26, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_update_his', '更新历史',   1, 99, 27, 99, NULL, 0, 0, 0, NULL);

INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_resrel',     '资源关系',   1, 99, 31, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_maplayer',   '地图图层',   1, 99, 32, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_mapservice', '地图服务',   1, 99, 33, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_viewport',   '视图',       1, 99, 34, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_region',     '区域',       1, 99, 35, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_layer',      '图层',       1, 99, 36, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_mapara',     '制图参数',   1, 99, 37, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_loginlog',   '登录日志',   1, 99, 38, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_operlog',    '操作日志',   1, 99, 39, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysgroup',   '组',         1, 99, 40, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_usergroup',  '用户组',     1, 99, 41, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_sysds',      '数据源',     1, 99, 42, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_docrecyb',   '文档回收站', 1, 99, 44, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_media',      '附件',       1, 99, 45, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_urlmap',     'URL映射',    1, 99, 46, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_usersql',    '自定义SQL',  1, 99, 47, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_coderule',   '编码规则',   1, 99, 48, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_ruletab',    '数据规则',   1, 99, 52, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_authett',    '实体授权',   1, 99, 53, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_cmdtool',    '工具配置',   1, 99, 54, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_resdir',     '资源目录',   1, 99, 55, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_userhabit',  '用户习惯',   1, 99, 56, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_smsconfig',  '短信模版',   1, 99, 57, 99, NULL, 0, 0, 0, NULL);


/* 各个系统自定义部分minor，建议从80往后 */


/* 需要支持多语言支持 */
UPDATE cx_entity SET loc='{"loc":"sysdef.{no}","defval":"{namec}"}'                          WHERE name='cx_sysdef';
UPDATE cx_entity SET loc='{"loc":"entity.{name}","defval":"{namec}"}'                        WHERE name='cx_entity';
UPDATE cx_entity SET loc='{"loc":"fld.{tabname}.{colname}","defval":"{namec}"}'              WHERE name='cx_fld';
UPDATE cx_entity SET loc='{"loc":"fldvalue.{tabname}.{colname}.{disp}","defval":"{dispc}"}'  WHERE name='cx_fldvalue';
UPDATE cx_entity SET loc='{"loc":"plugin.{name}","defval":"{namec}"}'                        WHERE name='cx_plugin';
UPDATE cx_entity SET loc='{"loc":"func.{name}","defval":"{namec}"}'                          WHERE name='cx_func';
UPDATE cx_entity SET loc='{"loc":"organ.{code}","defval":"{namec}"}'                         WHERE name='cx_organ';
UPDATE cx_entity SET loc='{"loc":"maplayer.{code}","defval":"{namec}"}'                      WHERE name='cx_maplayer';
UPDATE cx_entity SET loc='{"loc":"mapservice.{name}","defval":"{namec}"}'                    WHERE name='cx_mapservice';
UPDATE cx_entity SET loc='{"loc":"region.{no}","defval":"{namec}"}'                          WHERE name='cx_region';
UPDATE cx_entity SET loc='{"loc":"layer.{code}","defval":"{namec}"}'                         WHERE name='cx_layer';
UPDATE cx_entity SET loc='{"loc":"cmdtool.{name}","defval":"{namec}"}'                       WHERE name='cx_cmdtool';
UPDATE cx_entity SET loc='{"loc":"feedback.{name}","defval":"{namec}"}'                      WHERE name='cx_feedback';

INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_procgrp',    '流程组',     1, 99, 60, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_procs',      '流程',       1, 99, 61, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_delegate',   '委办',       1, 99, 62, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_procassi',   '流程人员',   1, 99, 63, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_seqbill',    '序号编码',   1, 99, 64, 99, NULL, 0, 0, 0, NULL);
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_proccomp',   '完结通知',   1, 99, 65, 99, NULL, 0, 0, 0, NULL);

/* 需要支持多语言支持 */
UPDATE cx_entity SET loc='{"loc":"procgrp.{name}","defval":"{namec}"}'   WHERE name='cx_procgrp';
UPDATE cx_entity SET loc='{"loc":"procs.{prockey}","defval":"{namec}"}'  WHERE name='cx_procs';

