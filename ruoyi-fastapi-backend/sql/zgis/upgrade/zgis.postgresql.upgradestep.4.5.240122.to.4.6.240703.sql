update cx_syscfg set value = '4.6.240703' where no = 'BaseDbVer' /**/

/*
alter table cx_syscfg add cata varchar(32)
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL)

INSERT INTO cx_syscfg(cata,sys,no,namec,memo,value) VALUES('cx', 'ver',   'BaseDbVer',     '基础数据库版本',   NULL,                           '4.5.240102')
*/

/*
activity7 自动升级以后缺失的脚本
--alter table ACT_RE_DEPLOYMENT add VERSION_ integer
--alter table ACT_RE_DEPLOYMENT add column PROJECT_RELEASE_VERSION_ varchar(255)

alter table cx_fld add memo varchar(256)
alter table cx_fld alter column disprows DROP NOT NULL
*/

alter table ACT_RE_PROCDEF add column APP_VERSION_ integer/**/
alter table ACT_RU_TASK add column APP_VERSION_ integer/**/
alter table ACT_RU_EXECUTION add column APP_VERSION_ integer/**/
alter table ACT_RU_TASK add column BUSINESS_KEY_ varchar(255)/**/
ALTER TABLE act_hi_actinst ADD COLUMN delete_reason_ text/**/

delete from cx_syscache where tabname='cx_ruletab' and sys='21'/**/

/* cx_media表 新增字段 */
alter table cx_media add column fts smallint default 0/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_media',     'fts',        '是否同步全文检索',           2, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL)/**/

delete from cx_fldvalue where tabname='cx_media' and colname='fts'/**/
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_media',     'fts',          1, '0',            '否')/**/
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_media',     'fts',          2, '1',            '是')/**/

/* 系统表新增字段 */

ALTER TABLE cx_cmdtool ADD COLUMN uicfg character varying(128)/**/
ALTER TABLE cx_cmdtool ADD COLUMN cata character varying(32)/**/
ALTER TABLE cx_datafmt ADD COLUMN cata character varying(32)/**/
ALTER TABLE cx_datavsl ADD COLUMN cata character varying(32)/**/
ALTER TABLE cx_fld ADD COLUMN grasyn character varying(6)/**/
ALTER TABLE cx_maplayer ADD COLUMN grp_code character varying(64)/**/
ALTER TABLE cx_procs ADD COLUMN mybill character varying(32)/**/
ALTER TABLE cx_region ADD COLUMN name character varying(32)/**/
ALTER TABLE cx_region ADD COLUMN coor character varying(512)/**/
ALTER TABLE cx_resdir ADD COLUMN value character varying(64)/**/
ALTER TABLE cx_resdir ADD COLUMN params character varying(256)/**/
ALTER TABLE cx_resrel ADD COLUMN memo character varying(128)/**/
ALTER TABLE cx_validator ADD COLUMN cata character varying(32)/**/

INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'uicfg',         'UI配置',       1, 0, 13, 1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'cata',          '分类',         1, 0, 14, 1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'grasyn',        '图形同步',     1, 0, 16, 1, 1, 1, NULL,          0, NULL, '右向左依次：1-统计，2-图形同步，4-标注')/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_maplayer',   'grp_code',      '组编码',       1, 0, 0,  1, 1, 0, NULL,          1, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'mybill',    '工单插件',     0,17,1,  1,1,1,   0, NULL,        NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'name',          '名称',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'coor',          '范围多边形',   1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'value',         '值对象',       1, 0, 18, 1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'params',        '参数',         1, 0, 19, 1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'memo',          '备注',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'no',            '模版编号',     1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_validator',  'cata',          '分类',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL)/**/



/* 新增表 */
drop table cx_sysds/**/
create table cx_sysds
(
    id          SERIAL          NOT NULL PRIMARY KEY,
    no          VARCHAR(64),
    namec       VARCHAR(64),
    src_type    VARCHAR(32),
    dbo         VARCHAR(32),
    dbms        VARCHAR(32),
    params      VARCHAR(512),
    memo        VARCHAR(256)
);/**/

DELETE FROM cx_fld WHERE tabname='cx_sysds'/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'no',          '编号',           1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'namec',       '名称',           1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'src_type',    '数据源类型',      2, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'dbo',         '数据库拥有者',    1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'dbms',        '数据库类型',      2, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'params',      '数据库连接参数',   1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',     'memo',        '备注',           1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL)/**/


create table cx_dataset
(
    id          SERIAL		    NOT NULL PRIMARY KEY,
    no          VARCHAR(32),
    namec       VARCHAR(32),
    glno        VARCHAR(32),
    disporder   SMALLINT,
    src_type    VARCHAR(32),
    datasource  VARCHAR(32),
    params      VARCHAR(256),
    memo        VARCHAR(256)
);/**/

DELETE FROM cx_fld WHERE tabname='cx_dataset'/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'no',          '编号',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'namec',       '名称',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'glno',        '关联no',       1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'disporder',   '显示顺序',      1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'src_type',    '类型',         2, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'datasource',  '数据源',       1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'params',      '参数',         1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_dataset',     'memo',        '备注',         1, 0, 8,  1, 1, 0, NULL,          0, NULL, NULL)/**/


DELETE FROM cx_entity WHERE name='cx_dataset'/**/
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_dataset',  '数据集',          1, 99, 58, 99, NULL, 0, 0, 0, NULL)/**/


create table cx_datafld
(
    id          SERIAL          NOT NULL PRIMARY KEY,
    dataset     VARCHAR(32),
    colname     VARCHAR(32),
    namec       VARCHAR(32),
    isnum       SMALLINT,
    disporder   SMALLINT,
    disptype    VARCHAR(32),
    params      VARCHAR(32)
);/**/

DELETE FROM cx_fld WHERE tabname='cx_datafld'/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'dataset',       '数据集',        1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'colname',       '列名',          1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'namec',         '列中文名',       1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'isnum',         '是否数值',       1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'disporder',     '显示顺序',       1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'disptype',      '显示类型',       2, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL)/**/
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafld',     'params',        '参数',          1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL)/**/

DELETE FROM cx_entity WHERE name='cx_datafld'/**/
INSERT INTO cx_entity(name,namec,type,major,minor,domains,tabgrp,glmaj,glmin,log,loc) VALUES('cx_datafld',  '数据集字段配置表',   1, 99, 59, 99, NULL, 0, 0, 0, NULL)/**/
