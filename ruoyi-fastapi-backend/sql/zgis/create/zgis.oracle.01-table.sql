CREATE SEQUENCE seqcx_sysdef INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sysdef
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NUMBER(5)                         NOT NULL,
namec           VARCHAR2(64)                          NULL,
disporder       NUMBER(1)        DEFAULT(0)       NOT NULL
)/**/


CREATE SEQUENCE seqcx_syscfg INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_syscfg
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
no              VARCHAR2(32)                      NOT NULL,
namec           VARCHAR2(32)                          NULL,
value           VARCHAR2(1024)                    NOT NULL,
cata            VARCHAR2(32)                          NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_syscache INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_syscache
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
tabname         VARCHAR2(32)                      NOT NULL,
exp             VARCHAR2(128)                     NOT NULL,
cata            VARCHAR2(32)                          NULL,
exfld           VARCHAR2(128)                         NULL
)/**/


CREATE SEQUENCE seqcx_entity INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_entity
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                      NOT NULL,
namec           VARCHAR2(32)                          NULL,
type            NUMBER(5)                         NOT NULL,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
domains         NUMBER(5)       DEFAULT(0)        NOT NULL,
tabgrp          VARCHAR2(64)                          NULL,
glmaj           NUMBER(5)                         NOT NULL,
glmin           NUMBER(5)                         NOT NULL,
log             NUMBER(1)       DEFAULT(0)        NOT NULL,
loc             VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE seqcx_fld INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_fld
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
tabname         VARCHAR2(32)                      NOT NULL,
colname         VARCHAR2(32)                      NOT NULL,
namec           VARCHAR2(64)                          NULL,
disptype        NUMBER(2)                         NOT NULL,
isnum           NUMBER(1)                         NOT NULL,
disporder       NUMBER(2)                         NOT NULL,
newedit         NUMBER(1)                         NOT NULL,
editable        NUMBER(1)                         NOT NULL,
nullable        NUMBER(1)                         NOT NULL,
defval          VARCHAR2(32)                          NULL,
qrylevel        NUMBER(1)       DEFAULT(1)        NOT NULL,
grasyn          VARCHAR(6)                            NULL,
params          VARCHAR(128)                          NULL,
memo            VARCHAR(256)                          NULL
)/**/


CREATE SEQUENCE seqcx_fldvalue INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_fldvalue
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
tabname         VARCHAR2(32)                      NOT NULL,
colname         VARCHAR2(32)                      NOT NULL,
disporder       NUMBER(5)                         NOT NULL,
dbvalue         VARCHAR2(32)                      NOT NULL,
dispc           VARCHAR2(256)                         NULL,
disp            VARCHAR2(32)                          NULL
)/**/


CREATE SEQUENCE seqcx_plugin INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_plugin
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
name            VARCHAR2(64)                      NOT NULL,
namec           VARCHAR2(64)                          NULL,
container       VARCHAR2(32)                          NULL,
defchild        VARCHAR2(32)                          NULL,
uitype          NUMBER(2)                         NOT NULL,
runn            NUMBER(2)         DEFAULT(0)      NOT NULL,
url             VARCHAR2(64)                      NOT NULL,
cata            VARCHAR2(32)                          NULL,
icon            VARCHAR2(32)                          NULL,
uicfg           VARCHAR2(128)                         NULL,
button          VARCHAR2(512)                         NULL,
params          VARCHAR2(1024)                        NULL
)/**/


CREATE SEQUENCE seqcx_func INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_func
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NUMBER(5)                         NOT NULL,
name            VARCHAR2(64)                          NULL,
namec           VARCHAR2(64)                          NULL,
grp             VARCHAR2(64)                          NULL,
disporder       NUMBER(5)                         NOT NULL,
plugin          VARCHAR2(32)                          NULL,
icon            VARCHAR2(32)                          NULL,
target          VARCHAR2(32)                          NULL,
params          VARCHAR2(128)                         NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_organ INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_organ
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
glid            NUMBER(9)                         NOT NULL,
code            VARCHAR2(32)                      NOT NULL,
namec           VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE seqcx_user INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_user
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
glid            NUMBER(9)                         NOT NULL,
creator         NUMBER(9)       DEFAULT(0)        NOT NULL,
no              VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                      NOT NULL,
email           VARCHAR2(128)                         NULL,
cell            VARCHAR2(64)                          NULL,
jjlxr           VARCHAR2(32)                          NULL,
jjlxdh          VARCHAR2(64)                          NULL,
state           NUMBER(1)       DEFAULT(0)        NOT NULL
)/**/


CREATE SEQUENCE seqcx_userdep INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_userdep
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
userid          NUMBER(9)                         NOT NULL REFERENCES cx_user(id),
organid         NUMBER(9)                         NOT NULL REFERENCES cx_organ(id),
username        VARCHAR2(32)                      NOT NULL,
organname       VARCHAR2(32)                      NOT NULL,
position        VARCHAR2(32)    DEFAULT('员工')   NOT NULL
)/**/


CREATE TABLE cx_sysuser
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
no              VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                      NOT NULL,
password        VARCHAR2(64)                      NOT NULL,
imei            VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE seqcx_depadm INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_depadm
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
id0             NUMBER(9)                         NOT NULL REFERENCES cx_organ(id),
type            NUMBER(2)       DEFAULT(0)        NOT NULL,
userid          NUMBER(9)                         NOT NULL,
userno          VARCHAR2(32)                      NOT NULL,
username        VARCHAR2(32)                      NOT NULL
)/**/


CREATE SEQUENCE seqcx_sysrole INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sysrole
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
glid            NUMBER(9)                         NOT NULL,
creator         NUMBER(9)                         NOT NULL,
type            NUMBER(5)                         NOT NULL,
name            VARCHAR2(32)                      NOT NULL,
sys             NUMBER(5)                         NOT NULL,
vry             NUMBER(1)       DEFAULT(0)        NOT NULL,
disporder       NUMBER(1)       DEFAULT(0)        NOT NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_userrole INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_userrole
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
userid          NUMBER(9)                         NOT NULL REFERENCES cx_user(id),
roleid          NUMBER(9)                         NOT NULL REFERENCES cx_sysrole(id),
sys             NUMBER(5)                         NOT NULL,
vry             NUMBER(1)       DEFAULT(0)        NOT NULL
)/**/


CREATE SEQUENCE seqcx_sysroleobj INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sysroleobj
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NUMBER(5)                         NOT NULL,
roleid          NUMBER(9)                         NOT NULL REFERENCES cx_sysrole(id),
type            NUMBER(5)                         NOT NULL,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
objectid        VARCHAR2(64)                      NOT NULL,
opertype        VARCHAR2(128)                         NULL
)/**/


CREATE SEQUENCE seqcx_sysgroup INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sysgroup
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
no              VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                      NOT NULL,
memo            VARCHAR2(32)                          NULL
)/**/


CREATE SEQUENCE seqcx_usergroup INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_usergroup
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
userid          NUMBER(9)                         NOT NULL REFERENCES cx_user(id),
groupid         NUMBER(9)                         NOT NULL REFERENCES cx_sysgroup(id)
)/**/


CREATE SEQUENCE seqcx_resrel INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_resrel
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
zy_major        NUMBER(5)                         NOT NULL,
zy_minor        NUMBER(5)                         NOT NULL,
zy_id           NUMBER(9)                         NOT NULL,
gl_major        NUMBER(5)                         NOT NULL,
gl_minor        NUMBER(5)                         NOT NULL,
gl_id           NUMBER(9)                         NOT NULL,
type            NUMBER(3)                         NOT NULL,
idx             NUMBER(4)       DEFAULT(1)        NOT NULL
)/**/


CREATE SEQUENCE seqcx_maplayer INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_maplayer
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NVARCHAR2(24)                     NOT NULL,
code            NVARCHAR2(64)                     NOT NULL,
namec           NVARCHAR2(64)                         NULL,
glcode          NVARCHAR2(64)                         NULL,
grp_code        NVARCHAR2(64)                         NULL,
type            NVARCHAR2(12)                         NULL,
disporder       NUMBER(3)        DEFAULT(0)           NULL,
visible         NUMBER(3)        DEFAULT(1)           NULL,
zooms           NUMBER(3)        DEFAULT(0)           NULL,
zoome           NUMBER(3)        DEFAULT(0)           NULL,
svr_name        NVARCHAR2(32)                         NULL,
strategy        NVARCHAR2(64)                         NULL,
memo            NVARCHAR2(32)                         NULL
)/**/


CREATE SEQUENCE seqcx_mapservice INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_mapservice
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
name            NVARCHAR2(64)                     NOT NULL,
namec           NVARCHAR2(64)                         NULL,
maptype         NVARCHAR2(16)                     NOT NULL,
platform        NVARCHAR2(32)                         NULL,
url             NVARCHAR2(128)                        NULL,
layer           NVARCHAR2(64)                         NULL,
crs             NVARCHAR2(64)                         NULL,
format          NVARCHAR2(64)                         NULL,
params          NVARCHAR2(1024)                       NULL,
memo            NVARCHAR2(32)                         NULL
)/**/


CREATE SEQUENCE seqcx_viewport INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_viewport
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
region          VARCHAR2(24)                          NULL,
center          VARCHAR2(64)                          NULL,
extent          VARCHAR2(64)                          NULL,
orientation     VARCHAR2(64)                          NULL,
viewer          VARCHAR2(256)                         NULL,
fly             VARCHAR2(128)                         NULL,
levels          VARCHAR2(256)                         NULL,
memo            VARCHAR2(32)                          NULL
)/**/


CREATE SEQUENCE seqcx_region INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_region
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
glid            NUMBER(9)       DEFAULT(0)        NOT NULL,
no              VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                          NULL,
namec           VARCHAR2(32)                          NULL,
coor            VARCHAR2(512)                         NULL
)/**/


CREATE SEQUENCE seqcx_layer INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_layer
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
code            NVARCHAR2(24)                     NOT NULL,
namec           NVARCHAR2(32)                         NULL,
glcode          NVARCHAR2(24)                         NULL,
disporder       NUMBER(3)       DEFAULT(0)            NULL,
major           NUMBER(5)       DEFAULT(0)        NOT NULL,
minor           NUMBER(5)       DEFAULT(0)        NOT NULL,
exp             NVARCHAR2(64)                         NULL,
visible         NUMBER(3)       DEFAULT(1)            NULL,
zooms           NUMBER(3)       DEFAULT(0)            NULL,
zoome           NUMBER(3)       DEFAULT(0)            NULL,
render          VARCHAR2(128)                         NULL,
func            NVARCHAR2(64)                         NULL,
memo            NVARCHAR2(128)                        NULL
)/**/


CREATE SEQUENCE seqcx_mapara INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_mapara
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
layer           VARCHAR2(24)                      NOT NULL,
exp             VARCHAR2(128)                         NULL,
icon            NVARCHAR2(64)                         NULL,
model           NVARCHAR2(64)                         NULL,
"size"          VARCHAR2(32)                          NULL,
scale           VARCHAR2(24)    DEFAULT('[1,1,1]')    NULL,
outline_color   VARCHAR2(24)                          NULL,
outline_w       NUMBER(2)       DEFAULT(1)            NULL,
material        VARCHAR2(128)                         NULL,
params          VARCHAR2(256)                         NULL,
memo            NVARCHAR2(128)                        NULL
)/**/


CREATE SEQUENCE seqcx_loginlog INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_loginlog
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
userid          NUMBER(9)                         NOT NULL,
username        VARCHAR2(32)                      NOT NULL,
intime          DATE            DEFAULT(SYSDATE)  NOT NULL,
outtime         DATE                                  NULL,
userip          VARCHAR2(32)                          NULL
)/**/


CREATE SEQUENCE seqcx_operlog INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_operlog
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NUMBER(5)       DEFAULT(0)        NOT NULL,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
entityid        NUMBER(9)                         NOT NULL,
userid          NUMBER(9)                         NOT NULL,
username        VARCHAR2(32)                      NOT NULL,
opertype        NUMBER(5)                         NOT NULL,
opertime        DATE            DEFAULT(SYSDATE)  NOT NULL,
entityatt       clob                                  NULL
)/**/

CREATE SEQUENCE seqcx_media INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_media
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
entityid        NUMBER(9)                         NOT NULL,
"mode"          NUMBER(5)       DEFAULT(0)        NOT NULL,
filename        VARCHAR2(64)                      NOT NULL,
title           VARCHAR2(64)                          NULL,
uperson         VARCHAR2(32)                      NOT NULL,
udate           DATE            DEFAULT(SYSDATE)  NOT NULL,
filelength      NUMBER(19)      DEFAULT(0)        NOT NULL,
thumbnail       NUMBER(2)       DEFAULT(0)        NOT NULL,
preview         VARCHAR2(64)                          NULL,
task            VARCHAR2(32)                          NULL,
bustype         VARCHAR2(32)                          NULL,
dirid           NUMBER(9)       DEFAULT(0)        NOT NULL,
memo            VARCHAR2(128)                         NULL
)/**/


CREATE SEQUENCE seqcx_urlmap INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_urlmap
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                      NOT NULL,
url             VARCHAR2(128)                     NOT NULL,
memo            VARCHAR2(128)                         NULL
)/**/


CREATE SEQUENCE seqcx_usersql INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_usersql
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
keyno           VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                      NOT NULL,
colname         VARCHAR2(256)                         NULL,
coltype         VARCHAR2(256)                         NULL,
sqlstr          VARCHAR2(4000)                        NULL,
sqlcnt          VARCHAR2(4000)                        NULL,
paratype        VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_coderule INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_coderule
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
name            VARCHAR2(32)                          NULL,
rule            VARCHAR2(80)                          NULL,
memo            VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE seqcx_sqlexp INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sqlexp
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                      NOT NULL,
cata            VARCHAR2(32)                          NULL,
tab             VARCHAR2(32)                          NULL,
tables          VARCHAR2(64)                          NULL,
exp             VARCHAR2(2000)                    NOT NULL,
types           VARCHAR2(64)                          NULL,
vals            VARCHAR2(256)                         NULL,
cols            VARCHAR2(512)                         NULL,
sep             VARCHAR2(16)                          NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_sqlpro INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sqlpro
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                      NOT NULL,
cata            VARCHAR2(32)                          NULL,
pro             VARCHAR2(32)                      NOT NULL,
types           VARCHAR2(64)                          NULL,
vals            VARCHAR2(256)                         NULL,
cols            VARCHAR2(512)                         NULL,
sep             VARCHAR2(16)                          NULL,
tab             VARCHAR2(32)                      NOT NULL,
oper            VARCHAR2(32)                      NOT NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_authexp INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_authexp
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
tab             VARCHAR2(32)                          NULL,
prio            NUMBER(2)       DEFAULT(0)        NOT NULL,
name            VARCHAR2(64)                      NOT NULL,
expadd          VARCHAR2(256)                         NULL,
expdel          VARCHAR2(256)                         NULL,
expupd          VARCHAR2(256)                         NULL,
expqry          VARCHAR2(256)                         NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_authett INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_authett
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
tab             VARCHAR2(32)                      NOT NULL,
namec           VARCHAR2(32)                          NULL,
grp             VARCHAR2(32)                          NULL,
ord             NUMBER(5)        DEFAULT(0)       NOT NULL,
oper1           VARCHAR2(8)                           NULL,
opern           VARCHAR2(8)                           NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_ruletab INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_ruletab
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
tab             VARCHAR2(32)                      NOT NULL,
evt             VARCHAR2(8)                       NOT NULL,
exp             VARCHAR2(256)                     NOT NULL,
msg             VARCHAR2(256)                         NULL,
code            VARCHAR2(1024)                        NULL,
func            VARCHAR2(64)                          NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_cmdtool INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_cmdtool
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
node            VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                          NULL,
namec           VARCHAR2(64)                          NULL,
grp             VARCHAR2(32)                          NULL,
ord             NUMBER(5)                         NOT NULL,
plugin          VARCHAR2(32)                          NULL,
icon            VARCHAR2(32)                          NULL,
disp            VARCHAR2(128)                         NULL,
enable          VARCHAR2(128)                         NULL,
target          VARCHAR2(32)                          NULL,
params          VARCHAR2(256)                         NULL,
uicfg         VARCHAR2(128)                         NULL,
cata            VARCHAR2(32)                          NULL,
memo            VARCHAR2(256)                         NULL
)/**/


CREATE SEQUENCE seqcx_resdir INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_resdir
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             VARCHAR2(24)                      NOT NULL,
node            VARCHAR2(32)                      NOT NULL,
name            VARCHAR2(32)                          NULL,
grp             VARCHAR2(32)                          NULL,
ord             NUMBER(5)        DEFAULT(0)       NOT NULL,
type            VARCHAR2(16)                      NOT NULL,
idval           VARCHAR2(64)                          NULL,
label           VARCHAR2(64)                          NULL,
srctype         VARCHAR2(32)                      NOT NULL,
recursive       NUMBER(5)        DEFAULT(0)       NOT NULL,
source          VARCHAR2(256)                         NULL,
rootexp         VARCHAR2(256)                         NULL,
childexp        VARCHAR2(256)                         NULL,
orderby         VARCHAR2(64)                          NULL,
cache           VARCHAR2(64)                          NULL,
icon            VARCHAR2(64)                          NULL,
plugs           VARCHAR2(32)                          NULL,
value           VARCHAR2(64)                      NOT NULL,
params          VARCHAR2(256)                         NULL,
memo            VARCHAR2(128)                         NULL
)/**/


CREATE SEQUENCE seqcx_userhabit INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_userhabit
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys             NUMBER(5)                         NOT NULL,
userid          NUMBER(9)                         NOT NULL,
no              VARCHAR2(32)                      NOT NULL,
value           VARCHAR2(4000)                        NULL,
memo            VARCHAR2(128)                         NULL
)/**/



CREATE TABLE cx_docrecyb
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
major           NUMBER(5)                         NOT NULL,
minor           NUMBER(5)                         NOT NULL,
entityid        NUMBER(9)                         NOT NULL,
"mode"          NUMBER(5)       DEFAULT(0)        NOT NULL,
filename        VARCHAR2(64)                      NOT NULL,
title           VARCHAR2(64)                          NULL,
uperson         VARCHAR2(32)                      NOT NULL,
udate           DATE            DEFAULT(SYSDATE)  NOT NULL,
filelength      NUMBER(19)      DEFAULT(0)        NOT NULL,
thumbnail       NUMBER(2)       DEFAULT(0)        NOT NULL,
preview         VARCHAR2(64)                          NULL,
task            VARCHAR2(32)                          NULL,
bustype         VARCHAR2(32)                          NULL,
dirid           NUMBER(9)       DEFAULT(0)        NOT NULL,
memo            VARCHAR2(128)                         NULL,
dperson         VARCHAR2(32)                      NOT NULL,
dreason         VARCHAR2(64)                          NULL,
ddate           DATE            DEFAULT(SYSDATE)  NOT NULL
)/**/


CREATE SEQUENCE seqcx_docdir INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_docdir
(
id              NUMBER(9)                           NOT NULL PRIMARY KEY,
glid            NUMBER(9)       DEFAULT(0)          NOT NULL,
name            VARCHAR2(32)                            NULL,
namec           VARCHAR2(64)                        NOT NULL,
type            VARCHAR2(32)                        NOT NULL,
entityid        NUMBER(9)       DEFAULT(0)          NOT NULL
)/**/


CREATE SEQUENCE seqcx_docdirtmpl INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_docdirtmpl
(
id              NUMBER(9)                           NOT NULL PRIMARY KEY,
type            VARCHAR2(32)                        NOT NULL,
name            VARCHAR2(32)                            NULL,
namec           VARCHAR2(64)                        NOT NULL,
glname          VARCHAR2(32)                            NULL
)/**/


CREATE SEQUENCE seqcx_smsconfig INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_smsconfig
(
id              NUMBER(9)                          NOT NULL  PRIMARY KEY,
no              VARCHAR2(32)                       NOT NULL,
name            VARCHAR2(64)                       NOT NULL,
signname        VARCHAR2(64)                       NOT NULL,
template        VARCHAR2(64)                       NOT NULL,
params          VARCHAR2(256)                          NULL,
type            NUMBER(1)         DEFAULT 0        NOT NULL,
memo	        VARCHAR2(512)                      NOT NULL
)/**/

CREATE SEQUENCE seqcx_train INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_train
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY,
dirid           NUMBER(9)                          NOT NULL,
title           VARCHAR2(128)                      NOT NULL,
dir             VARCHAR2(128)                      NOT NULL,
type            VARCHAR2(32)                       NOT NULL,
intro           VARCHAR2(512)                      NOT NULL,
preview         VARCHAR2(128)                      NOT NULL,
width           NUMBER(9)             DEFAULT 0         NOT NULL,
height          NUMBER(9)             DEFAULT 0         NOT NULL,
length          NUMBER(9)             DEFAULT 0         NOT NULL,
memo            VARCHAR2(256)                          NULL
)/**/

CREATE SEQUENCE seqcx_datafmt INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_datafmt
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY,
sys             VARCHAR2(32)                       NOT NULL,
name            VARCHAR2(32)                       NOT NULL,
type            VARCHAR2(32)                       NOT NULL,
params          VARCHAR2(512)                      NOT NULL,
cata            VARCHAR2(32)                           NULL,
memo            VARCHAR2(128)                          NULL
)/**/

CREATE SEQUENCE seqcx_datavsl INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_datavsl
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY,
sys             VARCHAR2(32)                       NOT NULL,
name            VARCHAR2(32)                       NOT NULL,
type            VARCHAR2(32)                       NOT NULL,
params          VARCHAR2(512)                      NOT NULL,
cata            VARCHAR2(32)                           NULL,
memo            VARCHAR2(128)                          NULL
)/**/

CREATE SEQUENCE seqcx_tabcfg INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_tabcfg
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
sys    VARCHAR2(64) NOT NULL,
name   VARCHAR2(32) NOT NULL,
tab    VARCHAR2(32) NOT NULL,
flds   VARCHAR2(2048) NULL,
disp   VARCHAR2(512) NULL,
hide   VARCHAR2(512) NULL,
exp    VARCHAR2(128) NULL,
noexp  VARCHAR2(128) NULL,
rang   VARCHAR2(128) NULL,
norang VARCHAR2(128) NULL,
params VARCHAR2(512) NULL,
visual VARCHAR2(128) NULL,
nocol  VARCHAR2(512) NULL,
plugs  VARCHAR2(32) NULL,
value  VARCHAR2(64) NULL,
cata   VARCHAR2(32) NULL,
memo   VARCHAR2(128) NULL
)/**/

CREATE SEQUENCE seqcx_sequence INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_sequence
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                       NOT NULL,
curval          NUMBER(9)             DEFAULT 0         NOT NULL
)/**/

CREATE SEQUENCE seqcx_validator INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_validator
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY,
name            VARCHAR2(32)                       NOT NULL,
params          VARCHAR2(512)                      NOT NULL,
cata            VARCHAR2(32)                           NULL,
memo            VARCHAR2(128)                          NULL
)/**/

CREATE SEQUENCE seqcx_feedback INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_feedback
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY,
userid          NUMBER(9)                         NOT NULL,
username        VARCHAR2(32)                      NOT NULL,
contact         VARCHAR2(64)                      NOT NULL,
rq              DATE                              NOT NULL,
title           VARCHAR2(256)                     NOT NULL,
content         VARCHAR2(4000)                    NULL,
state           NUMBER(1)                           NOT NULL,
solution        VARCHAR2(256)                     NULL,
replyid         NUMBER(9)             DEFAULT 0   NOT NULL,
replyname       VARCHAR2(32)                          NULL,
replyrq         DATE                                  NULL,
memo            VARCHAR2(256)                         NULL
)/**/

CREATE SEQUENCE seqcx_resval INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_resval
(
id              NUMBER(9)                               NOT NULL PRIMARY KEY,
sys             VARCHAR2(32)                       NOT NULL,
type            VARCHAR2(64)                       NOT NULL,
flds            VARCHAR2(512)                      NOT NULL,
cata            VARCHAR2(32)                           NULL,
memo            VARCHAR2(128)                          NULL
)/**/

CREATE SEQUENCE seqcx_update INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_update
(
id              NUMBER(9)                          NOT NULL PRIMARY KEY ,
no              VARCHAR2(32)                       NOT NULL,
version         VARCHAR2(32)                       NOT NULL,
minversion      VARCHAR2(32)                       NOT NULL,
time            DATE                               NOT NULL,
build           VARCHAR2(32)                       NOT NULL,
url             VARCHAR2(512)                      NOT NULL,
len             NUMBER(9)          DEFAULT 0       NOT NULL,
count           NUMBER(9)          DEFAULT 0       NOT NULL,
starttime       DATE                                   NULL,
endtime         DATE                                   NULL,
name            VARCHAR2(64)                           NULL,
detail          VARCHAR2(512)                          NULL,
intro           VARCHAR2(512)                          NULL,
memo            VARCHAR2(256)                          NULL
)/**/

CREATE SEQUENCE seqcx_update_his INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_update_his
(
id              NUMBER(9)                         NOT NULL PRIMARY KEY ,
no              VARCHAR2(32)                       NOT NULL,
name            VARCHAR2(64)                       NOT NULL,
version         VARCHAR2(32)                       NOT NULL,
minversion      VARCHAR2(32)                           NULL,
time            DATE                               NOT NULL,
build           VARCHAR2(32)                       NOT NULL,
url             VARCHAR2(512)                      NOT NULL,
len             NUMBER(9)          DEFAULT 0       NOT NULL,
count           NUMBER(9)          DEFAULT 0       NOT NULL,
starttime       DATE                                   NULL,
endtime         DATE                                   NULL,
detail          VARCHAR2(512)                          NULL,
intro           VARCHAR2(512)                          NULL,
memo            VARCHAR2(256)                          NULL
)/**/

CREATE SEQUENCE seqcx_sysds INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
create table cx_sysds
(
    id          NUMBER(9)    NOT NULL PRIMARY KEY,
    no          varchar2(64),
    namec       varchar2(64),
    src_type    varchar2(32),
    dbo         varchar2(32),
    dbms        varchar2(32),
    params      varchar2(512),
    memo        varchar2(256)
)/**/

create table cx_dataset
(
    id          NUMBER(9)    NOT NULL PRIMARY KEY,
    no          varchar(32),
    namec       varchar(32),
    glno        varchar(32),
    disporder   NUMBER(2),
    src_type    varchar2(32),
    datasource  varchar2(32),
    params      varchar2(256),
    memo        varchar2(256)
)/**/


create table cx_datafld
(
    id          NUMBER(9)    NOT NULL PRIMARY KEY,
    dataset     varchar(32),
    colname     varchar(32),
    namec       varchar(32),
    isnum       NUMBER(1),
    disporder   NUMBER(2),
    disptype    varchar(32),
    params      varchar(32)
)/**/

create table cx_role_rootdir
(
    id          NUMBER(9)  NOT NULL PRIMARY KEY,
    roleid      NUMBER(9),
    major       NUMBER(9),
    minor       NUMBER(9),
    eid         NUMBER(9),
    type       NUMBER(1),
    objectid   VARCHAR(128)
)/**/


CREATE SEQUENCE SEQcx_procgrp INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_procgrp
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    sys             NUMBER(5)                         NOT NULL,
    name            VARCHAR2(32)                      NOT NULL,
    namec           VARCHAR2(64)                      NOT NULL,
    icon            VARCHAR2(32)                          NULL,
    disporder       NUMBER(5)                         NOT NULL,
    glgrp           VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE SEQcx_procs INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_procs
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    sys             NUMBER(5)                         NOT NULL,
    namec           VARCHAR2(64)                      NOT NULL,
    disporder       NUMBER(5)                         NOT NULL,
    grp             VARCHAR2(32)                      NOT NULL,
    prockey         VARCHAR2(32)                      NOT NULL,
    bill            VARCHAR2(16)                      NOT NULL,
    procid          VARCHAR2(64)                          NULL,
    tabname         VARCHAR2(32)                          NULL,
    proccls         VARCHAR2(64)                          NULL,
    plugins         VARCHAR2(256)                         NULL,
    hastask         NUMBER(1)       DEFAULT(0)        NOT NULL,
    hascomp         NUMBER(1)       DEFAULT(0)        NOT NULL,
    attach          NUMBER(1)       DEFAULT(0)        NOT NULL,
    icon            VARCHAR2(32)                          NULL,
    isstart         NUMBER(1)       DEFAULT(1)        NOT NULL,
    mybill          VARCHAR2(32)                          NULL,
    form            VARCHAR2(64)                          NULL
)/**/


CREATE SEQUENCE SEQcx_delegate INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_delegate
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    owner           VARCHAR2(32)                      NOT NULL,
    assignee        VARCHAR2(32)                      NOT NULL,
    name            VARCHAR2(32)                      NOT NULL,
    prockey         VARCHAR2(256)                         NULL,
    procname        VARCHAR2(64)                          NULL,
    sdate           DATE                              NOT NULL,
    edate           DATE                              NOT NULL,
    inuse           NUMBER(1)       DEFAULT(1)        NOT NULL
)/**/


CREATE SEQUENCE SEQcx_procassi INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_procassi
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    name            VARCHAR2(32)                      NOT NULL,
    fld1            VARCHAR2(32)                          NULL,
    val1            VARCHAR2(64)                          NULL,
    fld2            VARCHAR2(32)                          NULL,
    val2            VARCHAR2(64)                          NULL,
    fld3            VARCHAR2(32)                          NULL,
    val3            VARCHAR2(64)                          NULL,
    sel             VARCHAR2(16)                      NOT NULL,
    params          VARCHAR2(256)                     NOT NULL
)/**/


CREATE SEQUENCE SEQcx_proccomp INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_proccomp
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    instime         DATE            DEFAULT(SYSDATE)  NOT NULL,
    userno          VARCHAR2(32)                      NOT NULL,
    prockey         VARCHAR2(32)                      NOT NULL,
    busid           NUMBER(9)                         NOT NULL,
    reason          VARCHAR2(128)                          NULL
)/**/


CREATE SEQUENCE SEQcx_seqbill INCREMENT BY 1 MINVALUE 1 START WITH 1/**/
CREATE TABLE cx_seqbill
(
    id              NUMBER(9)                         NOT NULL PRIMARY KEY,
    name            VARCHAR2(32)                      NOT NULL,
    curtime         VARCHAR2(16)                      NOT NULL,
    curval          NUMBER(9)       DEFAULT(1)        NOT NULL,
    len             NUMBER(1)                         NOT NULL,
    ptn             VARCHAR2(32)                      NOT NULL,
    timptn          VARCHAR2(16)                      NOT NULL,
    memo            VARCHAR2(64)                          NULL
)/**/
