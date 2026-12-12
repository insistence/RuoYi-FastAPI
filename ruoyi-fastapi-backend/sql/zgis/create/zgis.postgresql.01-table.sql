CREATE EXTENSION postgis;/**/

CREATE TABLE cx_sysdef
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             SMALLINT                          NOT NULL,
namec           VARCHAR(64)                           NULL,
disporder       SMALLINT        DEFAULT 0         NOT NULL
);/**/



CREATE TABLE cx_syscfg
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
no              VARCHAR(32)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
value           VARCHAR(1024)                     NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_syscache
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
exp             VARCHAR(128)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
exfld           VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_entity
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
type            SMALLINT                          NOT NULL,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
domains         SMALLINT        DEFAULT(0)        NOT NULL,
tabgrp          VARCHAR(64)                           NULL,
glmaj           SMALLINT                          NOT NULL,
glmin           SMALLINT                          NOT NULL,
log             SMALLINT        DEFAULT(0)        NOT NULL,
loc             VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_fld
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
colname         VARCHAR(32)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
disptype        SMALLINT                          NOT NULL,
isnum           SMALLINT                          NOT NULL,
disporder       SMALLINT                          NOT NULL,
newedit         SMALLINT                          NOT NULL,
editable        SMALLINT                          NOT NULL,
nullable        SMALLINT                          NOT NULL,
defval          VARCHAR(32)                           NULL,
qrylevel        SMALLINT        DEFAULT(1)            NULL,
grasyn          VARCHAR(6)                            NULL,
params          VARCHAR(128)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_fldvalue
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
colname         VARCHAR(32)                       NOT NULL,
disporder       SMALLINT                          NOT NULL,
dbvalue         VARCHAR(32)                       NOT NULL,
dispc           VARCHAR(256)                          NULL,
disp            VARCHAR(32)                           NULL 
);/**/



CREATE TABLE cx_plugin
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
container       VARCHAR(32)                           NULL,
defchild        VARCHAR(32)                           NULL,
uitype          SMALLINT                          NOT NULL,
runn            SMALLINT        DEFAULT(0)        NOT NULL,
url             VARCHAR(64)                       NOT NULL,
cata            VARCHAR(32)                           NULL,
icon            VARCHAR(32)                           NULL,
uicfg           VARCHAR(128)                          NULL,
button          VARCHAR(512)                          NULL,
params          VARCHAR(1024)                         NULL 
);/**/



CREATE TABLE cx_func
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             SMALLINT                          NOT NULL,
name            VARCHAR(64)                           NULL,
namec           VARCHAR(64)                           NULL,
grp             VARCHAR(64)                           NULL,
disporder       SMALLINT                          NOT NULL,
plugin          VARCHAR(32)                           NULL,
icon            VARCHAR(32)                           NULL,
target          VARCHAR(32)                           NULL,
params          VARCHAR(128)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_organ
(
id              SERIAL                            NOT NULL PRIMARY KEY,
glid            INTEGER                           NOT NULL,
code            VARCHAR(32)                       NOT NULL,
namec           VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_user
(
id              SERIAL                            NOT NULL PRIMARY KEY,
glid            INTEGER                           NOT NULL,
creator         INTEGER         DEFAULT(0)        NOT NULL,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
email           VARCHAR(128)                          NULL,
cell            VARCHAR(64)                           NULL,
jjlxr           VARCHAR(32)                           NULL,
jjlxdh          VARCHAR(64)                           NULL,
state           SMALLINT        DEFAULT(0)        NOT NULL
);/**/



CREATE TABLE cx_userdep
(
id              SERIAL                            NOT NULL PRIMARY KEY,
userid          INTEGER                           NOT NULL REFERENCES cx_user(id),
organid         INTEGER                           NOT NULL REFERENCES cx_organ(id),
username        VARCHAR(32)                       NOT NULL,
organname       VARCHAR(32)                       NOT NULL,
position        VARCHAR(32)     DEFAULT('员工')   NOT NULL
);/**/


CREATE TABLE cx_sysuser
(
id              INTEGER                           NOT NULL PRIMARY KEY,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
password        VARCHAR(64)                       NOT NULL,
imei            VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_depadm
(
id              SERIAL                            NOT NULL PRIMARY KEY,
id0             INTEGER                           NOT NULL REFERENCES cx_organ(id),
type            SMALLINT        DEFAULT(0)        NOT NULL,
userid          INTEGER                           NOT NULL,
userno          VARCHAR(32)                       NOT NULL,
username        VARCHAR(32)                       NOT NULL
);/**/



CREATE TABLE cx_sysrole
(
id              SERIAL                            NOT NULL PRIMARY KEY,
glid            INTEGER                           NOT NULL,              
creator         INTEGER                           NOT NULL,
type            SMALLINT                          NOT NULL,
name            VARCHAR(32)                       NOT NULL,
sys             SMALLINT                          NOT NULL,
vry             SMALLINT        DEFAULT 0         NOT NULL,
disporder       SMALLINT        DEFAULT 0         NOT NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_userrole
(
id              SERIAL                            NOT NULL PRIMARY KEY,
userid          INTEGER                           NOT NULL REFERENCES cx_user(id),
roleid          INTEGER                           NOT NULL REFERENCES cx_sysrole(id),
sys             SMALLINT                          NOT NULL,
vry             SMALLINT        DEFAULT(0)        NOT NULL
);/**/



CREATE TABLE cx_sysroleobj
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             SMALLINT                          NOT NULL,
roleid          INTEGER                           NOT NULL REFERENCES cx_sysrole(id),
type            SMALLINT                          NOT NULL,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
objectid        VARCHAR(64)                           NULL,
opertype        VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_sysgroup
(
id              SERIAL                            NOT NULL PRIMARY KEY,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
memo            VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_usergroup
(
id              SERIAL                            NOT NULL PRIMARY KEY,
userid          INTEGER                           NOT NULL REFERENCES cx_user(id),
groupid         INTEGER                           NOT NULL REFERENCES cx_sysgroup(id)
);/**/



CREATE TABLE cx_resrel
(
id              SERIAL                            NOT NULL PRIMARY KEY,
zy_major        SMALLINT                          NOT NULL,
zy_minor        SMALLINT                          NOT NULL,
zy_id           INTEGER                           NOT NULL,
gl_major        SMALLINT                          NOT NULL,
gl_minor        SMALLINT                          NOT NULL,
gl_id           INTEGER                           NOT NULL,
type            SMALLINT                          NOT NULL,
idx             SMALLINT        DEFAULT(1)        NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_maplayer
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
code            VARCHAR(64)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
glcode          VARCHAR(64)                           NULL,
grp_code        VARCHAR(64)                           NULL,
type            VARCHAR(12)                           NULL,
disporder       SMALLINT        DEFAULT(0)        NOT NULL,
visible         SMALLINT        DEFAULT(1)        NOT NULL,
zooms           SMALLINT        DEFAULT(0)        NOT NULL,
zoome           SMALLINT        DEFAULT(0)        NOT NULL,
svr_name        VARCHAR(32)                           NULL,
strategy        VARCHAR(64)                           NULL,
memo            VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_mapservice
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(64)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
maptype         VARCHAR(16)                       NOT NULL,
platform        VARCHAR(32)                           NULL,
url             VARCHAR(128)                          NULL,
layer           VARCHAR(64)                           NULL,
crs             VARCHAR(64)                           NULL,
format          VARCHAR(64)                           NULL,
params          VARCHAR(1024)                         NULL,
memo            VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_viewport
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
region          VARCHAR(24)                           NULL,
center          VARCHAR(64)                           NULL,
extent          VARCHAR(64)                           NULL,
orientation     VARCHAR(64)                           NULL,
viewer          VARCHAR(256)                          NULL,
fly             VARCHAR(128)                          NULL,
levels          VARCHAR(256)                          NULL,
memo            VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_region
(
id              SERIAL                            NOT NULL PRIMARY KEY,
glid            INTEGER         DEFAULT(0)        NOT NULL,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(32)                           NULL,
coor            VARCHAR(512)                          NULL
);/**/



CREATE TABLE cx_layer
(
id              SERIAL                            NOT NULL PRIMARY KEY,
code            VARCHAR(24)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
glcode          VARCHAR(24)                           NULL,
disporder       SMALLINT        DEFAULT(0)        NOT NULL,
major           SMALLINT        DEFAULT(0)        NOT NULL,
minor           SMALLINT        DEFAULT(0)        NOT NULL,
exp             VARCHAR(64)                           NULL,
visible         SMALLINT        DEFAULT(1)        NOT NULL,
zooms           SMALLINT        DEFAULT(0)        NOT NULL,
zoome           SMALLINT        DEFAULT(0)        NOT NULL,
render          VARCHAR(128)                          NULL,
func            VARCHAR(64)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_mapara
(
id              SERIAL                            NOT NULL PRIMARY KEY,
layer           VARCHAR(24)                       NOT NULL,
exp             VARCHAR(128)                          NULL,
icon            VARCHAR(64)                           NULL,
model           VARCHAR(64)                           NULL,
size            VARCHAR(32)                           NULL,
scale           VARCHAR(24)     DEFAULT('[1,1,1]')    NULL,
outline_color   VARCHAR(24)                           NULL,
outline_w       SMALLINT        DEFAULT(0)            NULL,
material        VARCHAR(128)                          NULL,
params          VARCHAR(256)                          NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_loginlog
(
id              SERIAL                            NOT NULL PRIMARY KEY,
userid          INTEGER                           NOT NULL,
username        VARCHAR(32)                       NOT NULL,
intime          TIMESTAMP       DEFAULT(NOW())    NOT NULL,
outtime         TIMESTAMP                             NULL,
userip          VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_operlog
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             SMALLINT        DEFAULT(0)        NOT NULL,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
entityid        INTEGER                           NOT NULL,
userid          INTEGER                           NOT NULL,
username        VARCHAR(32)                       NOT NULL,
opertype        SMALLINT                          NOT NULL,
opertime        TIMESTAMP       DEFAULT(NOW())    NOT NULL,
entityatt       TEXT                                  NULL
);/**/

CREATE TABLE cx_media
(
id              SERIAL                            NOT NULL PRIMARY KEY,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
entityid        INTEGER                           NOT NULL,
mode            SMALLINT        DEFAULT(0)        NOT NULL,
filename        VARCHAR(256)                      NOT NULL,
title           VARCHAR(64)                           NULL,
uperson         VARCHAR(32)                       NOT NULL,
udate           TIMESTAMP       DEFAULT(NOW())    NOT NULL,
filelength      BIGINT         DEFAULT(0)        NOT NULL,
thumbnail       SMALLINT        DEFAULT(0)        NOT NULL,
preview         VARCHAR(64)                           NULL,
task            VARCHAR(32)                           NULL,
bustype         VARCHAR(32)                           NULL,
dirid           INTEGER         DEFAULT(0)        NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_urlmap
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
url             VARCHAR(128)                      NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_usersql
(
id              SERIAL                            NOT NULL PRIMARY KEY,
keyno           VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
colname         VARCHAR(256)                          NULL,
coltype         VARCHAR(256)                          NULL,
sqlstr          VARCHAR(4000)                         NULL,
sqlcnt          VARCHAR(4000)                         NULL,
paratype        VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_coderule
(
id              SERIAL                            NOT NULL PRIMARY KEY,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
name            VARCHAR(20)                           NULL,
rule            VARCHAR(80)                           NULL,
memo            VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_sqlexp
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
cata            VARCHAR(32)                           NULL,
tab             VARCHAR(32)                           NULL,
tables          VARCHAR(64)                           NULL,
exp             TEXT                              NOT NULL,
types           VARCHAR(64)                           NULL,
vals            VARCHAR(256)                          NULL,
cols            VARCHAR(512)                          NULL,
sep             VARCHAR(16)                           NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_sqlpro
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
cata            VARCHAR(32)                           NULL,
pro             VARCHAR(32)                       NOT NULL,
types           VARCHAR(64)                           NULL,
vals            VARCHAR(256)                          NULL,
cols            VARCHAR(512)                          NULL,
sep             VARCHAR(16)                           NULL,
tab             VARCHAR(32)                       NOT NULL,
oper            VARCHAR(32)                       NOT NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_authexp
(
id              SERIAL                            NOT NULL PRIMARY KEY,
tab             VARCHAR(32)                           NULL,
prio            SMALLINT        DEFAULT(0)        NOT NULL,
name            VARCHAR(64)                       NOT NULL,
expadd          VARCHAR(256)                          NULL,
expdel          VARCHAR(256)                          NULL,
expupd          VARCHAR(256)                          NULL,
expqry          VARCHAR(256)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_authett
(
id              SERIAL                            NOT NULL PRIMARY KEY,
tab             VARCHAR(32)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
grp             VARCHAR(32)                           NULL,
ord             SMALLINT        DEFAULT(0)        NOT NULL,
oper1           VARCHAR(8)                            NULL,
opern           VARCHAR(8)                            NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_ruletab
(
id              SERIAL                            NOT NULL PRIMARY KEY,
tab             VARCHAR(32)                       NOT NULL,
evt             VARCHAR(8)                        NOT NULL,
exp             VARCHAR(256)                      NOT NULL,
msg             VARCHAR(256)                          NULL,
code            VARCHAR(1024)                         NULL,
func            VARCHAR(64)                           NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_cmdtool
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
node            VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(64)                           NULL,
grp             VARCHAR(32)                           NULL,
ord             SMALLINT                          NOT NULL,
plugin          VARCHAR(32)                           NULL,
icon            VARCHAR(32)                           NULL,
disp            VARCHAR(128)                          NULL,
enable          VARCHAR(128)                          NULL,
target          VARCHAR(32)                           NULL,
params          VARCHAR(256)                          NULL,
uicfg           VARCHAR(128)                          NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(256)                          NULL
);/**/



CREATE TABLE cx_resdir
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(24)                       NOT NULL,
node            VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
grp             VARCHAR(32)                           NULL,
ord             SMALLINT        DEFAULT(0)        NOT NULL,
type            VARCHAR(16)                       NOT NULL,
idval           VARCHAR(64)                           NULL,
label           VARCHAR(64)                           NULL,
srctype         VARCHAR(32)                       NOT NULL,
recursive       SMALLINT        DEFAULT(0)        NOT NULL,
source          VARCHAR(256)                          NULL,
rootexp         VARCHAR(256)                          NULL,
childexp        VARCHAR(256)                          NULL,
orderby         VARCHAR(64)                           NULL,
cache           VARCHAR(64)                           NULL,
icon            VARCHAR(64)                           NULL,
plugs           VARCHAR(32)                           NULL,
value           VARCHAR(64)                       NOT NULL,
params          VARCHAR(256)                          NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_userhabit
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             SMALLINT                          NOT NULL,
userid          INTEGER                           NOT NULL,
no              VARCHAR(32)                       NOT NULL,
value           TEXT                                  NULL,
memo            VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_docrecyb
(
id              INTEGER                           NOT NULL PRIMARY KEY,
major           SMALLINT                          NOT NULL,
minor           SMALLINT                          NOT NULL,
entityid        INTEGER                           NOT NULL,
mode            SMALLINT        DEFAULT(0)        NOT NULL,
filename        VARCHAR(256)                      NOT NULL,
title           VARCHAR(64)                           NULL,
uperson         VARCHAR(32)                       NOT NULL,
udate           TIMESTAMP       DEFAULT(NOW())    NOT NULL,
filelength      BIGINT          DEFAULT(0)        NOT NULL,
thumbnail       SMALLINT        DEFAULT(0)        NOT NULL,
preview         VARCHAR(64)                           NULL,
task            VARCHAR(32)                           NULL,
bustype         VARCHAR(32)                           NULL,
dirid           INTEGER         DEFAULT(0)        NOT NULL,
memo            VARCHAR(128)                          NULL,
dperson         VARCHAR(32)                       NOT NULL,
dreason         VARCHAR(64)                           NULL,
ddate           TIMESTAMP       DEFAULT(NOW())    NOT NULL
);/**/



CREATE TABLE cx_docdir
(
id              SERIAL                            NOT NULL PRIMARY KEY,
glid            INTEGER         DEFAULT(0)        NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(64)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
entityid        INTEGER         DEFAULT(0)        NOT NULL
);/**/



CREATE TABLE cx_docdirtmpl
(
id              SERIAL                            NOT NULL PRIMARY KEY,
type            VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(64)                       NOT NULL,
glname          VARCHAR(32)                           NULL
);/**/



CREATE TABLE cx_smsconfig
(
 id             SERIAL                            NOT NULL PRIMARY KEY,
 no             VARCHAR(32)                       NOT NULL,
 name           VARCHAR(64)                       NOT NULL,
 signname       VARCHAR(64)                       NOT NULL,
 template       VARCHAR(64)                       NOT NULL,
 params         VARCHAR(256)                          NULL,
 type           SMALLINT          DEFAULT(1)          NULL,
 memo	        VARCHAR(512)                      NOT NULL
);/**/


CREATE TABLE cx_train
(
id              SERIAL                            NOT NULL PRIMARY KEY,
dirid           INTEGER                           NOT NULL,
title           VARCHAR(128)                      NOT NULL,
dir             VARCHAR(128)                      NOT NULL,
type            VARCHAR(32)                       NOT NULL,
intro           VARCHAR(512)                      NOT NULL,
preview         VARCHAR(128)                      NOT NULL,
width           INTEGER             DEFAULT 0     NOT NULL,
height          INTEGER             DEFAULT 0     NOT NULL,
length          INTEGER             DEFAULT 0     NOT NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE TABLE cx_datafmt
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE TABLE cx_datavsl
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE TABLE cx_tabcfg
(
id              SERIAL                            NOT NULL PRIMARY KEY,
sys             VARCHAR(64)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
tab             VARCHAR(32)                       NOT NULL,
flds            VARCHAR(2048)                         NULL,
disp            VARCHAR(512)                          NULL,
hide            VARCHAR(512)                          NULL,
exp             VARCHAR(128)                          NULL,
noexp           VARCHAR(128)                          NULL,
rang            VARCHAR(128)                          NULL,
norang          VARCHAR(128)                          NULL,
params          VARCHAR(512)                          NULL,
visual          VARCHAR(128)                          NULL,
nocol           VARCHAR(512)                          NULL,
plugs           VARCHAR(32)                           NULL,
value           VARCHAR(64)                           NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE TABLE cx_sequence
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
curval          INTEGER             DEFAULT 0     NOT NULL
);/**/


CREATE TABLE cx_validator
(
id              SERIAL                            NOT NULL PRIMARY KEY,
name            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE TABLE cx_feedback
(
id              SERIAL                            NOT NULL PRIMARY KEY,
userid          INTEGER                           NOT NULL,
username        VARCHAR(32)                       NOT NULL,
contact         VARCHAR(64)                       NOT NULL,
rq              TIMESTAMP                         NOT NULL,
title           VARCHAR(256)                      NOT NULL,
content         TEXT                                  NULL,
state           SMALLINT                           NOT NULL,
solution        VARCHAR(256)                          NULL,
replyid         INTEGER             DEFAULT 0     NOT NULL,
replyname       VARCHAR(32)                           NULL,
replyrq         TIMESTAMP                             NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE TABLE cx_resval
(
id              SERIAL                            NOT NULL PRIMARY KEY ,
sys             VARCHAR(32)                       NOT NULL,
type            VARCHAR(64)                       NOT NULL,
flds            VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE TABLE cx_update						/* 系统更新 */
(
id              SERIAL                            NOT NULL PRIMARY KEY ,
no              VARCHAR(32)                       NOT NULL,
version         VARCHAR(32)                       NOT NULL,
minversion      VARCHAR(32)                       NOT NULL,
time            TIMESTAMP                         NOT NULL,
build           VARCHAR(32)                       NOT NULL,
url             VARCHAR(512)                      NOT NULL,
len             BIGINT          DEFAULT 0         NOT NULL,
count           BIGINT          DEFAULT 0         NOT NULL,
starttime       TIMESTAMP                             NULL,
endtime         TIMESTAMP                             NULL,
name            VARCHAR(64)                           NULL,
detail          VARCHAR(512)                          NULL,
intro           VARCHAR(512)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE TABLE cx_update_his
(
id              SERIAL                            NOT NULL PRIMARY KEY ,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(64)                       NOT NULL,
version         VARCHAR(32)                       NOT NULL,
minversion      VARCHAR(32)                           NULL,
time            TIMESTAMP                         NOT NULL,
build           VARCHAR(32)                       NOT NULL,
url             VARCHAR(512)                      NOT NULL,
len             BIGINT          DEFAULT 0         NOT NULL,
count           BIGINT          DEFAULT 0         NOT NULL,
starttime       TIMESTAMP                             NULL,
endtime         TIMESTAMP                             NULL,
detail          VARCHAR(512)                          NULL,
intro           VARCHAR(512)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/

create table cx_sysds
(
    id       SERIAL              NOT NULL PRIMARY KEY,
    no       varchar(32),
    src_type varchar(32),
    params   varchar(255),
    memo     varchar(255),
    namec    varchar(64),
    dbms     varchar(32),
    dbo      varchar(32)
);/**/

create table cx_dataset
(
    id          SERIAL    NOT NULL PRIMARY KEY,
    no          varchar(32),
    namec       varchar(32),
    glno        varchar(32),
    disporder   smallint,
    src_type    varchar(32),
    datasource  varchar(32),
    params      varchar(256),
    memo        varchar(256)
);/**/

create table cx_datafld
(
    id          SERIAL    NOT NULL PRIMARY KEY,
    dataset     varchar(32),
    colname     varchar(32),
    namec       varchar(32),
    isnum       smallint,
    disporder   smallint,
    disptype    varchar(32),
    params      varchar(32)
);/**/

create table cx_role_rootdir
(
    id         SERIAL  NOT NULL PRIMARY KEY,
    roleid     INT,
    major      INT,
    minor      INT,
    eid        INT,
    type       INT,
    objectid   VARCHAR(128)
);/**/

CREATE TABLE cx_procgrp
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    sys             NUMERIC(5)                        NOT NULL,
    name            VARCHAR(32)                       NOT NULL,
    namec           VARCHAR(64)                       NOT NULL,
    icon            VARCHAR(32)                           NULL,
    disporder       NUMERIC(5)                        NOT NULL,
    glgrp           VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_procs
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    sys             NUMERIC(5)                        NOT NULL,
    namec           VARCHAR(64)                       NOT NULL,
    disporder       NUMERIC(5)                        NOT NULL,
    grp             VARCHAR(32)                       NOT NULL,
    prockey         VARCHAR(32)                       NOT NULL,
    bill            VARCHAR(16)                       NOT NULL,
    procid          VARCHAR(64)                       NOT NULL,
    tabname         VARCHAR(32)                           NULL,
    proccls         VARCHAR(64)                           NULL,
    plugins         VARCHAR(256)                          NULL,
    hastask         SMALLINT         DEFAULT 0         NOT NULL,
    hascomp         SMALLINT         DEFAULT 0         NOT NULL,
    attach          SMALLINT         DEFAULT 0         NOT NULL,
    icon            VARCHAR(32)                            NULL,
    isstart         SMALLINT         DEFAULT 1         NOT NULL,
    mybill          VARCHAR(32)                           NULL,
    form            VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_delegate
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    owner           VARCHAR(32)                       NOT NULL,
    assignee        VARCHAR(32)                       NOT NULL,
    name            VARCHAR(32)                       NOT NULL,
    prockey         VARCHAR(256)                          NULL,
    procname        VARCHAR(64)                           NULL,
    sdate           DATE                              NOT NULL,
    edate           DATE                              NOT NULL,
    inuse           SMALLINT         DEFAULT 1         NOT NULL
);/**/



CREATE TABLE cx_procassi
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    name            VARCHAR(32)                       NOT NULL,
    fld1            VARCHAR(32)                           NULL,
    val1            VARCHAR(64)                           NULL,
    fld2            VARCHAR(32)                           NULL,
    val2            VARCHAR(64)                           NULL,
    fld3            VARCHAR(32)                           NULL,
    val3            VARCHAR(64)                           NULL,
    sel             VARCHAR(16)                       NOT NULL,
    params          VARCHAR(256)                      NOT NULL
);/**/



CREATE TABLE cx_proccomp
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    instime         TIMESTAMP       DEFAULT NOW()     NOT NULL,
    userno          VARCHAR(32)                       NOT NULL,
    prockey         VARCHAR(32)                       NOT NULL,
    busid           INTEGER                           NOT NULL,
    reason          VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_seqbill
(
    id              SERIAL                            NOT NULL PRIMARY KEY,
    name            VARCHAR(32)                       NOT NULL,
    curtime         VARCHAR(16)                           NULL,
    curval          INTEGER         DEFAULT 1         NOT NULL,
    len             SMALLINT                          NOT NULL,
    ptn             VARCHAR(32)                       NOT NULL,
    timptn          VARCHAR(16)                           NULL,
    memo            VARCHAR(64)                           NULL
);/**/
