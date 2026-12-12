
DELETE FROM cx_fld WHERE tabname='cx_sysdef';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysdef',     'sys',           '系统号',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysdef',     'namec',         '名称',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysdef',     'disporder',     '排列位置',     1, 1, 3,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_syscfg';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'no',            '编码',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'namec',         '名称',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'value',         '键值',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_syscfg',     'memo',          '备注',         1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_entity';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'name',          '名字',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'namec',         '名称',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'type',          '类型',         2, 1, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'major',         '主类型',       1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'minor',         '子类型',       1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'domains',       '域',           2, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'tabgrp',        '图形表名',     1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'glmaj',         '关联主类型',   1, 1, 8,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'glmin',         '关联子类型',   1, 1, 9,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'log',           '记录日志',     2, 1, 10, 1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_entity',     'loc',           '多语言键',     1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_fld';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'tabname',       '数据表名',     1, 0, 2,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'colname',       '列名',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'namec',         '名称',         1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'disptype',      '显示类型',     2, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'isnum',         '是否数值型',   2, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'disporder',     '排列位置',     1, 1, 7,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'newedit',       '新输入可编辑', 2, 1, 8,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'editable',      '是否可编辑',   2, 1, 9,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'nullable',      '是否可空',     2, 1, 10, 1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'defval',        '默认值',       1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'qrylevel',      '查询级别',     2, 1, 14, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'grasyn',        '图形同步',     1, 0, 16, 1, 1, 1, NULL,          0, NULL, '右向左依次：1-统计，2-图形同步，4-标注');
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'params',        '参数',         1, 0, 21, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fld',        'memo',          '备注',         1, 0, 22, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_fldvalue';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'sys',           '系统号',       1, 0, 1,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'tabname',       '数据表名',     1, 0, 2,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'colname',       '列名',         1, 0, 3,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'disporder',     '排列位置',     1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'dbvalue',       '存储值',       1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'dispc',         '显示值',       1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_fldvalue',   'disp',          '显示键',       1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_plugin';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'name',          '名字',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'namec',         '名称',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'container',     '插件容器',     1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'defchild',      '默认子路由',   1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'uitype',        '界面类型',     2, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'runn',          '多实例',       1, 1, 7,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'url',           'URL',          1, 0, 8,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'cata',          '分类',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'icon',          '图标文件',     1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'uicfg',         'UI配置',       1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'button',        '插件按钮',     1, 0, 12, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_plugin',     'params',        '插件参数',     1, 0, 13, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_func';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'sys',           '系统号',       1, 1, 1,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'name',          '名字',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'namec',         '名称',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'grp',           '功能组',       1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'disporder',     '显示顺序',     1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'plugin',        '插件',         1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'icon',          '图片',         1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'target',        '组类型',       2, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'params',        '参数',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_func',       'memo',          '备注',         1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_organ';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_organ',      'glid',          'glid',         1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_organ',      'code',          '编码',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_organ',      'namec',         '名称',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_user';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'glid',          'glid',         1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'creator',       '创建者ID',     1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'no',            '帐号',         1, 0, 3,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'name',          '姓名',         1, 0, 4,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'email',         'EMail',        1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'cell',          '手机号码',     1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'jjlxr',         '紧急联系人',   1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'jjlxdh',        '紧急联系电话', 1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_user',       'state',         '状态',         2, 1, 10, 0, 0, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_sysuser';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysuser',    'no',            '登录名',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysuser',    'name',          '姓名',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysuser',    'password',      '密码',         1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysuser',    'imei',          'IMEI码',       1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_userdep';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userdep',    'organid',       'organid',      1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userdep',    'userid',        'userid',       1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userdep',    'organname',     '部门',         7, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userdep',    'username',      '姓名',         7, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userdep',    'position',      '职位',         2, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_depadm';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_depadm',     'id0',           'id0',          1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_depadm',     'type',          '类型',         2, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_depadm',     'userid',        'userid',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_depadm',     'username',      '姓名',         7, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_depadm',     'userno',        'userno',       1, 0, 0,  0, 0, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_sysrole';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'glid',          'glid',         1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'creator',       '创建者ID',     1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'name',          '名称',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'type',          '类型',         2, 1, 4,  1, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'sys',           '系统号',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'vry',           '需要审核',     2, 1, 6,  1, 1, 0,    0,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'disporder',     '排列位置',     1, 1, 7,  1, 1, 0,    1,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysrole',    'memo',          '备注',         1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_userrole';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userrole',   'userid',        '用户ID',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userrole',   'roleid',        '角色ID',       1, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userrole',   'sys',           '系统号',       1, 1, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_userrole',   'vry',           '需要审核',     2, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld where tabname='cx_sysroleobj';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'sys',           '系统号',       1, 1, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'roleid',        '角色ID',       1, 1, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'type',          '权限类别',     1, 1, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'major',         '主类型',       1, 1, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'minor',         '子类型',       1, 1, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'objectid',      '对象ID',       1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysroleobj', 'opertype',      '操作类型',     1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_sysgroup';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysgroup',   'no',            '编码',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysgroup',   'name',          '名称',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_sysgroup',   'memo',          '备注',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_usergroup';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_usergroup',  'userid',        '用户ID',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_usergroup',  'groupid',       '组ID',         1, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_resrel';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'zy_major',      '主类型',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'zy_minor',      '子类型',       1, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'zy_id',         '资源id',       1, 1, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'gl_major',      '父资源主类型', 1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'gl_minor',      '父资源子类型', 1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'gl_id',         '父资源id',     1, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'type',          '关联类型',     2, 1, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'idx',           '序号',         1, 1, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resrel',     'memo',          '备注',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_maplayer';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'code',          '编码',         1, 0, 2,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'namec',         '名称',         1, 0, 3,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'glcode',        '父编码',       1, 0, 4,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'grp_code',      '组编码',       1, 0, 0,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'type',          '图层类型',     2, 0, 5,  1, 1, 0, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'disporder',     '显示顺序',     1, 1, 6,  1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'visible',       '初始显示',     2, 1, 7,  1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'zooms',         '起始级别',     1, 1, 8,  1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'zoome',         '终止级别',     1, 1, 9,  1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'svr_name',      '地图服务名',   1, 0, 12, 1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'strategy',      '策略配置',     1, 0, 13, 1, 1, 1, NULL,          1, NULL, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,grasyn,params,memo) VALUES('99', 'cx_maplayer',   'memo',          '备注',         1, 0, 14, 1, 1, 1, NULL,          1, NULL, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_mapservice';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'name',          '编码',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'namec',         '名称',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'maptype',       '服务类型',     2, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'platform',      'GIS平台',      2, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'url',           '服务地址',     1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'layer',         '图层',         1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'crs',           '投影编号',     1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'format',        '格式',         1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'params',        '参数',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapservice', 'memo',          '备注',         1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_viewport';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'region',        '区域编码',     1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'center',        '中心点',       1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'extent',        '视图范围',     1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'orientation',   '视角姿态',     1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'viewer',        '查看器',       1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'fly',           '飞行配置',     1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'levels',        '级别',         1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_viewport',   'memo',          '备注',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_region';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'glid',          'glid',         1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'no',            '编码',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'name',          '名称',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'namec',         '中文名称',     1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_region',     'coor',          '范围多边形',   1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_layer';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'code',          '图层号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'namec',         '名称',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'glcode',        '关联图层',     1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'disporder',     '显示顺序',     1, 1, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'major',         '主类型',       1, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'minor',         '子类型',       1, 1, 7,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'exp',           '分层条件',     1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'visible',       '初始显示',     2, 1, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'zooms',         '起始级别',     1, 1, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'zoome',         '终止级别',     1, 1, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'render',        '渲染策略',     2, 0, 12, 1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'func',          '功能',         1, 0, 13, 1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_layer',      'memo',          '备注',         1, 0, 17, 1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_mapara';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'layer',         '图层号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'exp',           '分层条件',     1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'icon',          '图标',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'model',         '模型',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'size',          '显示尺寸',     1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'scale',         '缩放比例',     1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'outline_color', '轮廓线颜色',   1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'outline_w',     '轮廓线宽',     1, 1, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'material',      '填充材质',     1, 0, 9,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'params',        '参数',         1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_mapara',     'memo',          '备注',         1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_loginlog';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_loginlog',   'userid',        'userid',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_loginlog',   'username',      '姓名',         1, 0, 2,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_loginlog',   'intime',        '登录时间',     3, 0, 3,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_loginlog',   'outtime',       '登出时间',     3, 0, 4,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_loginlog',   'userip',        '用户ip',       1, 0, 5,  0, 0, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_operlog';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'sys',           '系统号',       1, 1, 1,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'major',         '主类型',       1, 1, 2,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'minor',         '子类型',       1, 1, 3,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'entityid',      '实体号',       1, 1, 4,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'userid',        'userid',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'username',      '上传人',       1, 0, 6,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'opertype',      '操作类型',     2, 1, 7,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'opertime',      '操作时间',     5, 0, 8,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_operlog',    'entityatt',     '属性',         1, 0, 9,  0, 0, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_sysds';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',      'name',          '名称',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',      'ds',            '数据源',       1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',      'dbo',           '拥有者',       1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_sysds',      'type',          '类型',         2, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_media';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'major',         '主类型',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'minor',         '子类型',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'entityid',      '实体ID',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'mode',          '存储模式',     1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'filename',      '存储名',       1, 0, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'title',         '文件名',       1, 0, 6,  0, 0, 0, NULL,          0, '{"align":"left"}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'uperson',       '上传人',       1, 0, 7,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'udate',         '上传日期',     3, 0, 8,  0, 0, 1, NULL,          0, '{"format":"Date"}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'filelength',    '大小',         1, 1, 9,  0, 0, 0, NULL,          0, '{"format":"Filelen","align":"right"}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'thumbnail',     '缩略图',       1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'preview',       '预览文件',     1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'task',          '环节',         1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'bustype',       '业务类型',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'dirid',         '目录',         1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_media',      'memo',          '备注',         1, 0, 14, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_urlmap';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_urlmap',     'name',          '名称',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_urlmap',     'url',           'Url',          1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_urlmap',     'memo',          '备注',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_usersql';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'keyno',         'key',          1, 0, 1,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'name',          '名称',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'colname',       '列名',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'coltype',       '列类型',       1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'sqlstr',        'SQL串',        1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'sqlcnt',        'SQL串求和',    1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_usersql',    'paratype',      '参数类型',     1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_coderule';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_coderule',   'major',         '主类型',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_coderule',   'minor',         '子类型',       1, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_coderule',   'name',          '名称',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_coderule',   'rule',          '规则配置',     1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_coderule',   'memo',          '备注',         1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_authett';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'tab',           '表名',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'namec',         '名称',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'grp',           '分组',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'ord',           '顺序',         1, 1, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'oper1',         '操作1',        1, 0, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'opern',         '操作N',        1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_authett',    'memo',          '备注',         1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_ruletab';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'tab',           '表名',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'evt',           '时机',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'exp',           '条件',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'msg',           '错误信息',     1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'code',          '处理代码',     1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'func',          '处理函数',     1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_ruletab',    'memo',          '备注',         1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_cmdtool';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'node',          '节点',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'name',          '名字',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'namec',         '名称',         1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'grp',           '分组',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'ord',           '显示顺序',     1, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'plugin',        '插件',         1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'icon',          '图片',         1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'disp',          '显示条件',     1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'enable',        '使能条件',     1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'target',        '组类型',       2, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'params',        '参数',         1, 0, 12, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'uicfg',         'UI配置',       1, 0, 13, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'cata',          '分类',         1, 0, 14, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_cmdtool',    'memo',          '备注',         1, 0, 15, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_resdir';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'node',          '节点',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'name',          '名字',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'grp',           '分组',         1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'ord',           '显示顺序',     1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'type',          '类型',         2, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'idval',         'ID值',         1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'label',         '标题',         1, 0, 8,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'srctype',       '数据源类型',   2, 0, 9,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'recursive',     '是否递归',     2, 1, 10, 1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'source',        '数据源',       1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'rootexp',       '根过滤',       1, 0, 12, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'childexp',      '非根过滤',     1, 0, 13, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'orderby',       '排序',         1, 0, 14, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'cache',         '缓存',         1, 0, 15, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'icon',          '图标',         1, 0, 16, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'plugs',         '插件',         1, 0, 17, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'value',         '值对象',       1, 0, 18, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'params',        '参数',         1, 0, 19, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resdir',     'memo',          '备注',         1, 0, 20, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_userhabit';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_userhabit',  'sys',           '系统号',       1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_userhabit',  'userid',        'userid',       1, 1, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_userhabit',  'no',            '编码',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_userhabit',  'value',         '值',           1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_userhabit',  'memo',          '备注',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_docrecyb';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'major',         '主类型',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'minor',         '子类型',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'entityid',      '实体ID',       1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'mode',          '存储模式',     1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'filename',      '存储名',       1, 0, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'title',         '文件名',       1, 0, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'uperson',       '上传人',       1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'udate',         '上传日期',     3, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'filelength',    '文件长度',     1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'thumbnail',     '缩略图',       1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'preview',       '预览文件',     1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'task',          '环节',         1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'bustype',       '业务类型',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'dirid',         '目录',         1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'memo',          '备注',         1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'dperson',       '删除人',       1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'dreason',       '删除原因',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docrecyb',   'ddate',         '删除日期',     3, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_docdir';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdir',     'glid',          '父ID',         1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdir',     'name',          '命名',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdir',     'namec',         '名称',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdir',     'type',          '类型',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdir',     'entityid',      '实体ID',       1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_docdirtmpl';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdirtmpl', 'type',          '父ID',         1, 1, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdirtmpl', 'name',          '命名',         1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdirtmpl', 'namec',         '名称',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_docdirtmpl', 'glname',        '类型',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_smsconfig';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'no',            '模版编号',     1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'name',          '模版名称',     1, 0, 2,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'signname',      '短信签名',     1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'template',      '短信模版编号', 1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'params',     '模版参数',     1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'type',          '短信类型',     1, 1, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_smsconfig',  'memo',        '中文描述',     1, 0, 7,  1, 1, 0, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_train';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'dirid',         'dirid',        1, 1, 0,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'title',         '课程名称',     1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'dir',           '目录',         1, 0, 3,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'type',          '类型',         1, 0, 4,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'intro',         '简介',         1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'preview',       '预览文件',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'width',         '宽度',         1, 1, 7,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'height',        '高度',         1, 1, 8,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'length',        '长度',         1, 1, 5,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_train',      'memo',          '备注',         1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_datafmt';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'name',          '命名',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'type',          '类型',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'params',        '参数',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datafmt',    'memo',          '备注',         1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_datavsl';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'name',          '命名',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'type',          '类型',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'params',        '参数',         1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'cata',          '分类',         1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_datavsl',    'memo',          '备注',         1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_tabcfg';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'sys',           '系统号',       1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'name',          '命名',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'tab',           '表名',         1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'flds',          '字段信息',     1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'disp',          '显示字段',     1, 0, 5,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'hide',          '隐藏字段',     1, 0, 6,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'exp',           '搜索字段',     1, 0, 7,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'noexp',         '排除搜索字段', 1, 0, 8,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'rang',          '范围字段',     1, 0, 9,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'norang',        '禁止范围字段', 1, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'params',        '参数',         1, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'visual',        '可视化',       1, 0, 12, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'nocol',         '不返回列',     1, 0, 13, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'plugs',         '插件',         1, 0, 14, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'value',         '值对象',       1, 0, 15, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'cata',          '分类',         1, 0, 16, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_tabcfg',     'memo',          '备注',         1, 0, 17, 1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_validator';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_validator',  'name',          '命名',         1, 0, 1,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_validator',  'params',        '参数',         1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_validator',  'cata',          '分类',         1, 0, 3,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_validator',  'memo',          '备注',         1, 0, 4,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_feedback';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'userid',        'userid',       1, 1, 0,  1, 1, 1, '{_userId}',   0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'username',      '提交人',       1, 0, 2,  0, 0, 0, '{_userName}', 0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'contact',       '联系方式',     1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'rq',            '提交日期',     3, 0, 4,  0, 0, 0, '{today}',     0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'title',         '标题',         1, 0, 5,  1, 1, 0, NULL,          0, '{"rows":2}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'content',       '问题',         4, 0, 6,  1, 1, 0, NULL,          0, '{"rows":8}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'state',         '状态',         2, 1, 7,  0, 1, 0, '0',           0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'solution',      '解决方案',     1, 0, 8,  0, 1, 1, NULL,          0, '{"rows":4}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'replyid',       'replyid',      1, 1, 0,  0, 0, 0, '0',           0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'replyname',     '回复人',       1, 0, 10, 0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'replyrq',       '回复日期',     3, 0, 11, 0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_feedback',   'memo',          '备注',         1, 0, 12, 1, 1, 1, NULL,          0, '{"rows":2}', NULL);


DELETE FROM cx_fld WHERE tabname='cx_resval';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resval',     'sys',           '系统号',       1, 1, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resval',     'type',          '类型',         1, 0, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resval',     'flds',          '字段',         1, 0, 0,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resval',     'cata',          '分类',         1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_resval',     'memo',          '备注',         1, 0, 0,  1, 1, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_update';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'no',            '系统号',       1, 0, 1,  0, 0, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'name',          '应用名称',     1, 0, 2,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'version',       '版本号',       1, 0, 3,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'minversion',    '最低版本号',   1, 0, 4,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'time',          '发布时间',     5, 0, 5,  0, 0, 0, '{now}',       0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'build',         '发布序号',     1, 0, 6,  1, 1, 0, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'url',           '下载地址',     1, 0, 14, 1, 1, 0, NULL,          0, '{"rows":4}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'len',           '文件大小',     1, 1, 8,  0, 0, 0, '0',           0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'count',         '下载次数',     1, 1, 9,  1, 0, 0, '0',           0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'starttime',     '开始时间',     5, 0, 10, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'endtime',       '结束时间',     5, 0, 11, 1, 1, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'detail',        '升级详情',     1, 0, 12, 1, 1, 0, NULL,          0, '{"rows":4}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'intro',         '应用说明',     1, 0, 13, 1, 1, 0, NULL,          0, '{"rows":4}', NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('0',  'cx_update',     'memo',          '备注',         1, 0, 15, 1, 1, 1, NULL,          0, '{"rows":2}', NULL);


DELETE FROM cx_fld WHERE tabname='cx_update_his';
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'no',            '系统号',       1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'name',          '应用名称',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'version',       '版本号',       1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'minversion',    '最低版本号',   1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'time',          '发布时间',     5, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'build',         '发布序号',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'url',           '下载地址',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'len',           '文件大小',     1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'count',         '下载次数',     1, 1, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'starttime',     '开始时间',     5, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'endtime',       '结束时间',     5, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'detail',        '升级详情',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'intro',         '应用说明',     1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,disptype,isnum,disporder,newedit,editable,nullable,defval,qrylevel,params,memo) VALUES('99', 'cx_update_his', 'memo',          '备注',         1, 0, 0,  0, 0, 1, NULL,          0, NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_procgrp';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'sys',       '系统号',       0, 1,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'name',      '命名',         0, 2,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'namec',     '名称',         0, 3,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'icon',      '图标',         0, 4,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'disporder', '显示顺序',     1, 5,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procgrp',  'glgrp',     '关联组',       0, 6,1,  1,1,0,   0, NULL,        NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_procs';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'sys',       '系统号',       1, 1,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'namec',     '流程中文名',   0, 3,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'disporder', '显示顺序',     1, 4,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'grp',       '流程组',       0, 5,1,  1,1,0,   1, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'prockey',   '流程Key',      0, 6,1,  1,0,0,   1, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'bill',      '工单名字',     0, 7,1,  1,0,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'procid',    '流程Id',       0, 8,1,  1,0,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'tabname',   '表名',         0, 9,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'proccls',   '流程处理类',   0,10,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'plugins',   '插件',         0,11,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'hastask',   '同步状态',     1,12,2,  1,1,1,   0, '0',         NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'attach',    '需要附件',     1,13,2,  1,1,1,   0, '0',         NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'hascomp',   '完结通知',     1,14,2,  1,1,1,   0, '0',         NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'icon',      '图标',         0,15,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'isstart',   '直接发起',     1,16,2,  1,1,1,   0, '1',         NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'mybill',    '工单插件',     0,17,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_procs',    'form',      '属性模板',     0,18,1,  1,1,1,   0, NULL,        NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_delegate';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'owner',     '委托人',       0, 1,1,  0,0,0,   0, '{_userNo}', NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'assignee',  'assignee',     0, 0,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'name',      '受托人',       0, 3,7,  1,1,0,   1, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'prockey',   'prockey',      0, 0,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'procname',  '流程名称',     0, 5,7,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'sdate',     '起始日期',     0, 6,3,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'edate',     '终止日期',     0, 7,3,  1,1,0,   0, '{today}',   NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('0',  'cx_delegate', 'inuse',     '在用',         1, 8,2,  0,1,0,   0, '1',         NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_procassi';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'name',      '名称',         0, 1,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'fld1',      '字段1',        0, 2,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'val1',      '值1',          0, 3,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'fld2',      '字段2',        0, 4,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'val2',      '值2',          0, 5,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'fld3',      '字段3',        0, 6,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'val3',      '值3',          0, 7,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'sel',       '选择方式',     0, 7,2,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_procassi', 'params',    '参数',         0, 8,1,  1,1,0,   0, NULL,        NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_proccomp';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99',  'cx_proccomp', 'instime',   '完结时间',     0, 0,5,  0,0,1,   0, NULL,       NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_proccomp', 'userno',    '用户名',       0, 0,1,  0,0,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_proccomp', 'prockey',   '流程Key',      0, 0,1,  0,0,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_proccomp', 'busid',     '业务表ID',     1, 0,1,  0,0,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99',  'cx_proccomp', 'reason',    '事由',         0, 0,1,  0,0,1,   0, NULL,       NULL, NULL);


DELETE FROM cx_fld WHERE tabname='cx_seqbill';
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'name',      '名称',         0, 1,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'curtime',   '当前计时',     0, 2,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'curval',    '当前序号',     1, 3,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'len',       '序号长度',     1, 4,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'ptn',       '编号模板',     0, 5,1,  1,1,0,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'timptn',    '计时模板',     0, 6,1,  1,1,1,   0, NULL,        NULL, NULL);
INSERT INTO cx_fld(sys,tabname,colname,namec,isnum,disporder,disptype,newedit,editable,nullable,qrylevel,defval,params,memo) VALUES('99', 'cx_seqbill',  'memo',      '备注',         0, 7,1,  1,1,1,   0, NULL,        NULL, NULL);

