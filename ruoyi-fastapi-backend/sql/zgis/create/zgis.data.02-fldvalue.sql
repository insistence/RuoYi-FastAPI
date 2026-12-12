
DELETE FROM cx_fldvalue WHERE tabname='cx_entity';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'domain',       1, '99',           '配置');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'type',         1, '1',            '表');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'type',         2, '2',            '点');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'type',         3, '3',            '线');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'type',         4, '4',            '面');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'log',          1, '0',            '否');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_entity',     'log',          2, '1',            '是');


DELETE FROM cx_fldvalue WHERE tabname='cx_fld';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'isnum',        1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'isnum',        2, '0',            '否');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     1, '1',            '文本');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     2, '2',            '下拉框');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     3, '3',            '日期');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     4, '4',            '富文本');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     5, '5',            '日期+时间');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'disptype',     6, '6',            '下拉(可改)');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'newedit',      1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'newedit',      2, '0',            '否');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'editable',     1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'editable',     2, '0',            '否');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'nullable',     1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'nullable',     2, '0',            '否');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'qrylevel',     1, '1',            '第1级');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_fld',        'qrylevel',     2, '2',            '第2级');


DELETE FROM cx_fldvalue WHERE tabname='cx_plugin';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_plugin',     'uitype',       1, '1',            '对话框');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_plugin',     'uitype',       2, '2',            'TAB页');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_plugin',     'uitype',       3, '3',            '路由');


DELETE FROM cx_fldvalue WHERE tabname='cx_func';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_func',       'target',       1, 'menu',         '菜单');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_func',       'target',       2, 'toolbar',      '工具条');


DELETE FROM cx_fldvalue WHERE tabname='cx_user';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_user',       'state',        1, '0',            '正常');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_user',       'state',        2, '1',            '停用');


DELETE FROM cx_fldvalue WHERE tabname='cx_userdep';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'organname',    1, 'BS',           'plugin:SelOrgan,field:namec,#{organid}:id');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'username',     1, 'BS',           'plugin:SelOrganUser,field:name,#{userid}:id');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     1, '员工',         '员工');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     2, '副组长',       '副组长');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     3, '组长',         '组长');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     4, '副经理',       '副经理');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     5, '经理',         '经理');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     6, '副总经理',     '副总经理');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     7, '总经理',       '总经理');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userdep',    'position',     8, '董事长',       '董事长');


DELETE FROM cx_fldvalue WHERE tabname='cx_depadm';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_depadm',     'username',     1, 'BS',           'plugin:SelOrganUser,field:name,#{userid}:id,#{userno}:no');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_depadm',     'type',         1, '0',            '分管');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_depadm',     'type',         2, '1',            '负责人');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_depadm',     'type',         3, '2',            '副经理');

DELETE FROM cx_fldvalue WHERE tabname='cx_sysrole';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysrole',    'type',         1, '1',            '角色');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysrole',    'type',         2, '0',            '角色组');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysrole',    'vry',          1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysrole',    'vry',          2, '0',            '否');


DELETE FROM cx_fldvalue WHERE tabname='cx_userrole';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userrole',   'vry',          1, '1',            '是');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_userrole',   'vry',          2, '0',            '否');


DELETE FROM cx_fldvalue WHERE tabname='cx_sysroleobj' and colname='type';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         1, '1',            '功能权限');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         2, '2',            '按钮权限');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         3, '7',            '实体权限');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         4, '3',            '区域权限');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         5, '4',            '要素层权限');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_sysroleobj', 'type',         6, '5',            '地图权限');


DELETE FROM cx_fldvalue WHERE tabname='cx_resrel';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_resrel',     'type',         1, '1',            '附属物');


DELETE FROM cx_fldvalue WHERE tabname='cx_maplayer';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'type',         1, 'vector',       '矢量');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'type',         2, 'image',        '影像');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'type',         3, 'terrain',      '地形');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'type',         4, 'model',        '模型');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'visible',      1, '0',            '隐藏');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_maplayer',    'visible',      2, '1',            '显示');


DELETE FROM cx_fldvalue WHERE tabname='cx_mapservice';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      1, 't_xyz',        'xyz地形');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      2, '3dtiles',      '切片模型');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      3, 'gltf',         '单体模型');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      7, 'wms',          'WMS');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      8, 'wmts',         'WMTS');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',      9, 'xyz',          'XYZ');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     10, 'arcgis',       'Arcgis地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     15, 'tdt',          '天地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     16, 'gaode',        '高德地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     17, 'baidu',        '百度地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     18, 'tencent',      '腾讯地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     19, 'tms',          'TMS地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'maptype',     20, 'mapbox',       'MapBox地图');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'platform',     1, 'geoserver',    'GeoServer');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'platform',     2, 'arcgis',       'ArcGIS');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'platform',     3, 'supermap',     'SuperMap');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0', 'cx_mapservice',  'platform',     2, 'mapgis',       'MapGIS');


DELETE FROM cx_fldvalue WHERE tabname='cx_operlog';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_operlog',    'opertype',     1, '1',            '插入');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_operlog',    'opertype',     2, '2',            '删除');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_operlog',    'opertype',     3, '3',            '修改');


DELETE FROM cx_fldvalue WHERE tabname='cx_sysds';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_sysds',      'type',         1, 'Oracle',       'Oracle');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_sysds',      'type',         2, 'MySql',        'MySql');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_sysds',      'type',         3, 'PostgreSQL',   'PostgreSQL');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_sysds',      'type',         4, 'SqlServer',    'SqlServer');


DELETE FROM cx_fldvalue WHERE tabname='cx_cmdtool';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_cmdtool',    'target',       1, 'rmenu',        '右键菜单');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_cmdtool',    'target',       2, 'toolbar',      '工具条');


DELETE FROM cx_fldvalue WHERE tabname='cx_resdir';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'type',         1, 'node',         '结点');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'type',         2, 'leaf',         '叶子');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'srctype',      1, 'Label',        '标签');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'srctype',      2, 'FileSys',      '文件系统');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'srctype',      3, 'MemObj',       '内存对象');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'srctype',      4, 'Table',        '表');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'recursive',    1, 'rmenu',        '右键菜单');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_resdir',     'recursive',    2, 'toolbar',      '工具条');


DELETE FROM cx_fldvalue WHERE tabname='cx_smsconfig';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_smsconfig',   'type',        1,  '验证码',       '验证码');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('99', 'cx_smsconfig',   'type',        2,  '通知短信',     '通知短信');


DELETE FROM cx_fldvalue WHERE tabname='cx_feedback';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_feedback',    'state',       1,  '0',            '提交');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc) VALUES('0',  'cx_feedback',    'state',       2,  '1',            '关闭');


DELETE FROM cx_fldvalue WHERE tabname='cx_procs';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'hastask',  1, '0',          '否',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'hastask',  2, '1',          '是',                                                             '');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'attach',   1, '0',          '否',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'attach',   2, '1',          '是',                                                             '');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'hascomp',  1, '0',          '否',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'hascomp',  2, '1',          '是',                                                             '');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'isstart',  1, '0',          '否',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_procs',    'isstart',  2, '1',          '是',                                                             '');


DELETE FROM cx_fldvalue WHERE tabname='cx_delegate';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_delegate', 'name',     1, 'BS',         'plugin:SelOrganUser,field:name,#{assignee}:no',                  '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_delegate', 'procname', 1, 'BS',         'plugin:SelProc,field:label,#{prockey}:value',  '');

INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_delegate', 'inuse',    1, '1',          '是',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('0',  'cx_delegate', 'inuse',    2, '0',          '否',                                                             '');


DELETE FROM cx_fldvalue WHERE tabname='cx_procassi';
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('99', 'cx_procassi', 'sel',      1, 'group',      '组',                                                             '');
INSERT INTO cx_fldvalue(sys,tabname,colname,disporder,dbvalue,dispc,disp) VALUES('99', 'cx_procassi', 'sel',      2, 'deppos',     '部门+职位',                                                      '');


