CREATE SEQUENCE seqcx_sysdef INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sysdef
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             INT                               NOT NULL,
namec           VARCHAR(64)                           NULL,
disporder       INT            DEFAULT(0)         NOT NULL
);/**/


CREATE SEQUENCE seqcx_syscfg INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_syscfg
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
no              VARCHAR(32)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
value           VARCHAR(1024)                     NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_syscache INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_syscache
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
exp             VARCHAR(128)                      NOT NULL,
cata            VARCHAR(32)                           NULL,	/* 分类 */
exfld           VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_entity INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_entity
(
id              INT                               NOT NULL PRIMARY KEY  ,
name            VARCHAR(32)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
type            INT                               NOT NULL, 
major           INT                               NOT NULL, 
minor           INT                               NOT NULL,  
domains         INT                               NOT NULL, 
tabgrp          VARCHAR(64)                           NULL,
glmaj           INT                               NOT NULL, 
glmin           INT                               NOT NULL,  
log             INT             DEFAULT(0)        NOT NULL,  
loc             VARCHAR(64)                           NULL
);/**/

CREATE SEQUENCE seqcx_fld INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_fld
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
colname         VARCHAR(32)                       NOT NULL,          
namec           VARCHAR(64)                           NULL,
disptype        INT                               NOT NULL,
isnum           INT                               NOT NULL,
disporder       INT                               NOT NULL,
newedit         INT                               NOT NULL,
editable        INT                               NOT NULL,          
nullable        INT                               NOT NULL,          
defval          VARCHAR(32)                           NULL,
qrylevel        INT             DEFAULT(1)        NOT NULL,
grasyn          VARCHAR(6)                            NULL,
params          VARCHAR(128)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_fldvalue INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_fldvalue
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
tabname         VARCHAR(32)                       NOT NULL,
colname         VARCHAR(32)                       NOT NULL,
disporder       INT                               NOT NULL,
dbvalue         VARCHAR(32)                       NOT NULL,
dispc           VARCHAR(256)                          NULL,
disp            VARCHAR(32)                           NULL
);/**/


CREATE SEQUENCE seqcx_plugin INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_plugin
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
name            VARCHAR(64)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
container       VARCHAR(32)                           NULL,
defchild        VARCHAR(32)                           NULL,
uitype          INT                               NOT NULL,
runn            INT             DEFAULT(0)        NOT NULL,
url             VARCHAR(64)                       NOT NULL,
cata            VARCHAR(32)                           NULL,
icon            VARCHAR(32)                           NULL,
uicfg           VARCHAR(128)                          NULL,
button          VARCHAR(512)                          NULL,
params          VARCHAR(1024)                         NULL
);/**/


CREATE SEQUENCE seqcx_func INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_func
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             INT                               NOT NULL,
name            VARCHAR(64)                           NULL,
namec           VARCHAR(64)                           NULL,
grp             VARCHAR(64)                           NULL,
disporder       INT                               NOT NULL,
plugin          VARCHAR(32)                           NULL,
icon            VARCHAR(32)                           NULL,
target          VARCHAR(32)                           NULL,
params          VARCHAR(128)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_organ INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_organ                                                    
(
id              INT                               NOT NULL PRIMARY KEY  ,
glid            INT                               NOT NULL,
code            VARCHAR(32)                       NOT NULL,
namec           VARCHAR(64)                           NULL
);/**/


CREATE SEQUENCE seqcx_user INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_user
(
id              INT                               NOT NULL PRIMARY KEY  ,
glid            INT                               NOT NULL,
creator         INT             DEFAULT(0)        NOT NULL,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
email           VARCHAR(128)                          NULL,
cell            VARCHAR(64)                           NULL,
jjlxr           VARCHAR(32)                           NULL,
jjlxdh          VARCHAR(64)                           NULL,
state           INT             DEFAULT(0)        NOT NULL
);/**/



CREATE SEQUENCE seqcx_userdep INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_userdep
(
id              INT                               NOT NULL PRIMARY KEY  ,
userid          INT                               NOT NULL REFERENCES cx_user(id),
organid         INT                               NOT NULL REFERENCES cx_organ(id),  
username        VARCHAR(32)                       NOT NULL,
organname       VARCHAR(32)                       NOT NULL,
position        VARCHAR(32)     DEFAULT('员工')   NOT NULL
);/**/

CREATE SEQUENCE seqcx_sysuser INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sysuser
(
id              INT                               NOT NULL PRIMARY KEY,  
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
password        VARCHAR(64)                       NOT NULL,
imei            VARCHAR(64)                           NULL
);/**/


CREATE SEQUENCE seqcx_depadm INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_depadm
(
id              INT                               NOT NULL PRIMARY KEY  ,
id0             INT                               NOT NULL REFERENCES cx_organ(id),
type            INT             DEFAULT(0)        NOT NULL, 
userid          INT                               NOT NULL, 
userno          VARCHAR(32)                       NOT NULL, 
username        VARCHAR(32)                       NOT NULL     
);/**/


CREATE SEQUENCE seqcx_sysrole INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sysrole
(
id              INT                               NOT NULL PRIMARY KEY  ,
glid            INT                               NOT NULL,
creator         INT            DEFAULT(0)         NOT NULL,  
type            INT                               NOT NULL,
name            VARCHAR(32)                       NOT NULL,      
sys             INT                               NOT NULL,
vry             INT             DEFAULT(0)        NOT NULL,
disporder       INT             DEFAULT(0)        NOT NULL,
memo            VARCHAR(256)                          NULL          
);/**/


CREATE SEQUENCE seqcx_userrole INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_userrole
(
id              INT                               NOT NULL PRIMARY KEY  ,
userid          INT                               NOT NULL REFERENCES cx_user(id),  
roleid          INT                               NOT NULL REFERENCES cx_sysrole(id),  
sys             INT                               NOT NULL,
vry             INT             DEFAULT(0)        NOT NULL
);/**/


CREATE SEQUENCE seqcx_sysroleobj INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sysroleobj
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             INT                               NOT NULL,
roleid          INT            DEFAULT(0)         NOT NULL REFERENCES cx_sysrole(id),  
type            INT                               NOT NULL,
major           INT            DEFAULT(0)         NOT NULL,
minor           INT            DEFAULT(0)         NOT NULL,
objectid        VARCHAR(64)                           NULL,
opertype        VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_sysgroup INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sysgroup
(
id              INT                               NOT NULL PRIMARY KEY  ,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
memo            VARCHAR(32)                           NULL
);/**/


CREATE SEQUENCE seqcx_usergroup INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_usergroup
(
id              INT                               NOT NULL PRIMARY KEY  ,
userid          INT                               NOT NULL REFERENCES cx_user(id),  
groupid         INT                               NOT NULL REFERENCES cx_sysgroup(id)  
);/**/


CREATE SEQUENCE seqcx_resrel INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_resrel
(
id              INT                               NOT NULL PRIMARY KEY  ,
zy_major        INT                               NOT NULL,
zy_minor        INT                               NOT NULL,
zy_id           INT                               NOT NULL,
gl_major        INT                               NOT NULL,
gl_minor        INT                               NOT NULL,
gl_id           INT                               NOT NULL,
type            INT                               NOT NULL,
idx             INT             DEFAULT(1)        NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_maplayer INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_maplayer
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL,
code            VARCHAR(64)                       NOT NULL,
namec           VARCHAR(64)                           NULL,
glcode          VARCHAR(64)                           NULL,
grp_code        VARCHAR(64)                           NULL,
type            VARCHAR(12)                           NULL,
disporder       INT             DEFAULT(0)            NULL,
visible         INT             DEFAULT(1)            NULL,
zooms           INT             DEFAULT(0)            NULL,
zoome           INT             DEFAULT(0)            NULL,
svr_name        VARCHAR(32)                           NULL,
strategy        VARCHAR(64)                           NULL,
memo            VARCHAR(32)                           NULL   
);/**/


CREATE SEQUENCE seqcx_mapservice INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_mapservice
(
id              INT                               NOT NULL PRIMARY KEY  ,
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


CREATE SEQUENCE seqcx_viewport INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_viewport
(
id              INT                               NOT NULL PRIMARY KEY  ,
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


CREATE SEQUENCE seqcx_region INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_region
(
id              INT                               NOT NULL PRIMARY KEY  ,
glid            INT             DEFAULT(0)        NOT NULL,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(32)                           NULL,
coor            VARCHAR(512)                          NULL
);/**/


CREATE SEQUENCE seqcx_layer INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_layer
(
id              INT                               NOT NULL PRIMARY KEY  ,
code            VARCHAR(24)                       NOT NULL,
namec           VARCHAR(32)                           NULL,
glcode          VARCHAR(24)                           NULL,
disporder       INT             DEFAULT(0)        NOT NULL,
major           INT             DEFAULT(0)        NOT NULL,
minor           INT             DEFAULT(0)        NOT NULL,
exp             VARCHAR(64)                           NULL,
visible         INT             DEFAULT(1)        NOT NULL,
zooms           INT             DEFAULT(0)        NOT NULL,
zoome           INT             DEFAULT(0)        NOT NULL,
render          VARCHAR(128)                          NULL,
func            VARCHAR(64)                           NULL,                
memo            VARCHAR(128)                          NULL   
);/**/


CREATE SEQUENCE seqcx_mapara INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_mapara
(
id              INT                               NOT NULL PRIMARY KEY  ,
layer           VARCHAR(24)                       NOT NULL,
exp             VARCHAR(128)                          NULL,
icon            VARCHAR(64)                           NULL,
model           VARCHAR(64)                           NULL,
size            VARCHAR(32)                           NULL,
scale           VARCHAR(24)     DEFAULT('[1,1,1]')    NULL,
outline_color   VARCHAR(24)                           NULL,
outline_w       INT             DEFAULT(0)            NULL,
material        VARCHAR(128)                          NULL,
params          VARCHAR(256)                          NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_loginlog INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_loginlog
(
id              INT                               NOT NULL PRIMARY KEY  ,
userid          INT                               NOT NULL,
username        VARCHAR(32)                       NOT NULL,
intime          DATETIME        DEFAULT(SYSDATE)  NOT NULL,
outtime         DATETIME                              NULL,
userip          VARCHAR(32)                           NULL
);/**/


CREATE SEQUENCE seqcx_operlog INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_operlog
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             INT                               NOT NULL,
major           INT                               NOT NULL,
minor           INT                               NOT NULL,
entityid        INT                               NOT NULL,
userid          INT                               NOT NULL,
username        VARCHAR(32)                       NOT NULL,
opertype        INT                               NOT NULL,
opertime        DATETIME        DEFAULT(SYSDATE)  NOT NULL,
entityatt       TEXT                                  NULL
);/**/

CREATE SEQUENCE seqcx_media INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_media                                  
(
id              INT                               NOT NULL PRIMARY KEY  ,
major           INT                               NOT NULL,
minor           INT                               NOT NULL,
entityid        INT                               NOT NULL,
mode            INT             DEFAULT(0)        NOT NULL,
filename        VARCHAR(256)                      NOT NULL,
title           VARCHAR(64)                           NULL,
uperson         VARCHAR(32)                       NOT NULL,
udate           DATETIME        DEFAULT(SYSDATE)  NOT NULL,
filelength      BIGINT          DEFAULT(0)        NOT NULL,
thumbnail       SMALLINT        DEFAULT(0)        NOT NULL,
preview         VARCHAR(64)                           NULL,
task            VARCHAR(32)                           NULL,
bustype         VARCHAR(32)                           NULL,
dirid           INT             DEFAULT(0)        NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_urlmap INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_urlmap                                  
(
id              INT                               NOT NULL PRIMARY KEY  ,
name            VARCHAR(32)                       NOT NULL,
url             VARCHAR(128)                      NOT NULL,
memo            VARCHAR(128)                          NULL
);/**/


CREATE SEQUENCE seqcx_usersql INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_usersql
(
id              INT                               NOT NULL PRIMARY KEY  ,
keyno           VARCHAR(32)                       NOT NULL,          
name            VARCHAR(32)                       NOT NULL,          
colname         VARCHAR(256)                          NULL,          
coltype         VARCHAR(256)                          NULL,          
sqlstr          VARCHAR(4000)                         NULL,          
sqlcnt          VARCHAR(4000)                         NULL,          
paratype        VARCHAR(256)                          NULL              
);/**/


CREATE SEQUENCE seqcx_coderule INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_coderule
(
id              INT                               NOT NULL PRIMARY KEY  ,
major           INT                               NOT NULL,          
minor           INT                               NOT NULL,          
name            VARCHAR(32)                           NULL,          
rule            VARCHAR(80)                           NULL,          
memo            VARCHAR(64)                           NULL              
);/**/


CREATE SEQUENCE seqcx_sqlexp INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sqlexp                      
(
id              INT                               NOT NULL PRIMARY KEY  ,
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


CREATE SEQUENCE seqcx_sqlpro INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_sqlpro
(
id              INT                               NOT NULL PRIMARY KEY  ,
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


CREATE SEQUENCE seqcx_authexp INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_authexp
(
id              INT                               NOT NULL PRIMARY KEY  ,
tab             VARCHAR(32)                           NULL,
prio            TINYINT         DEFAULT(0)        NOT NULL,
name            VARCHAR(64)                       NOT NULL,
expadd          VARCHAR(256)                          NULL,
expdel          VARCHAR(256)                          NULL,
expupd          VARCHAR(256)                          NULL,
expqry          VARCHAR(256)                          NULL,
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_authett INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_authett                     
(
id              INT                               NOT NULL PRIMARY KEY  ,
tab             VARCHAR(32)                       NOT NULL, 
namec           VARCHAR(32)                           NULL,
grp             VARCHAR(32)                           NULL, 
ord             INT             DEFAULT(0)        NOT NULL, 
oper1           VARCHAR(8)                            NULL, 
opern           VARCHAR(8)                            NULL, 
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_ruletab INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_ruletab                      
(
id              INT                               NOT NULL PRIMARY KEY  ,
tab             VARCHAR(32)                       NOT NULL, 
evt             VARCHAR(8)                        NOT NULL, 
exp             VARCHAR(256)                      NOT NULL, 
msg             VARCHAR(256)                          NULL, 
code            VARCHAR(1024)                         NULL, 
func            VARCHAR(64)                           NULL, 
memo            VARCHAR(256)                          NULL
);/**/


CREATE SEQUENCE seqcx_cmdtool INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_cmdtool                      
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL, 
node            VARCHAR(32)                       NOT NULL, 
name            VARCHAR(32)                           NULL, 
namec           VARCHAR(64)                           NULL, 
grp             VARCHAR(32)                           NULL, 
ord             INT                               NOT NULL, 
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


CREATE SEQUENCE seqcx_resdir INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_resdir                      
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(24)                       NOT NULL, 
node            VARCHAR(32)                       NOT NULL, 
name            VARCHAR(32)                           NULL, 
grp             VARCHAR(32)                           NULL, 
ord             INT             DEFAULT(0)        NOT NULL,
type            VARCHAR(16)                       NOT NULL,
idval           VARCHAR(64)                           NULL,
label           VARCHAR(64)                           NULL, 
srctype         VARCHAR(32)                       NOT NULL, 
recursive       INT             DEFAULT(0)        NOT NULL, 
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


CREATE SEQUENCE seqcx_userhabit INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_userhabit                      
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             INT                               NOT NULL, 
userid          INT                               NOT NULL, 
no              VARCHAR(32)                       NOT NULL, 
value           TEXT                                  NULL, 
memo            VARCHAR(128)                          NULL     
);/**/


CREATE SEQUENCE seqcx_docrecyb INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_docrecyb
(
id              INT                               NOT NULL PRIMARY KEY  ,
major           INT                               NOT NULL,
minor           INT                               NOT NULL,
entityid        INT                               NOT NULL,
mode            INT             DEFAULT(0)        NOT NULL,
filename        VARCHAR (256)                     NOT NULL,
title           VARCHAR (64)                          NULL,
uperson         VARCHAR (32)                      NOT NULL,
udate           DATETIME        DEFAULT(SYSDATE)  NOT NULL,
filelength      BIGINT          DEFAULT(0)        NOT NULL,
thumbnail       SMALLINT        DEFAULT(0)        NOT NULL,
preview         VARCHAR(64)                           NULL,
task            VARCHAR (32)                          NULL,
bustype         VARCHAR (32)                          NULL,
dirid           INT             DEFAULT(0)        NOT NULL,
memo            VARCHAR (128)                         NULL,
dperson         VARCHAR (32)                      NOT NULL,
dreason         VARCHAR(64)                           NULL,
ddate           DATETIME        DEFAULT(SYSDATE)  NOT NULL
);/**/


CREATE SEQUENCE seqcx_docdir INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_docdir
(
id              INT                               NOT NULL PRIMARY KEY  ,
glid            INT             DEFAULT(0)        NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(64)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
entityid        INT             DEFAULT(0)        NOT NULL
);/**/


CREATE SEQUENCE seqcx_docdirtmpl INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_docdirtmpl
(
id              INT                               NOT NULL PRIMARY KEY  ,
type            VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                           NULL,
namec           VARCHAR(64)                       NOT NULL,
glname          VARCHAR(32)                           NULL
);/**/

CREATE SEQUENCE seqcx_smsconfig INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_smsconfig
(
id              INT                               NOT NULL PRIMARY KEY  ,
no              VARCHAR(32)                       NOT NULL,
name            VARCHAR(64)                       NOT NULL,
signname        VARCHAR(64)                       NOT NULL,
template        VARCHAR(64)                       NOT NULL,
params          VARCHAR(256)                          NULL,
type            INT             DEFAULT(1)        NOT NULL,
memo	        VARCHAR(512)                      NOT NULL
);/**/

CREATE SEQUENCE seqcx_train INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_train
(
id              INT                               NOT NULL PRIMARY KEY  ,
dirid           INT                               NOT NULL,
title           VARCHAR(128)                      NOT NULL,
dir             VARCHAR(128)                      NOT NULL,
type            VARCHAR(32)                       NOT NULL,
intro           VARCHAR(512)                      NOT NULL,
preview         VARCHAR(128)                      NOT NULL,
width           INT             DEFAULT(0)        NOT NULL,
height          INT             DEFAULT(0)        NOT NULL,
length          INT             DEFAULT(0)        NOT NULL,
memo            VARCHAR(256)                          NULL
);/**/

CREATE SEQUENCE seqcx_datafmt INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_datafmt
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/

CREATE SEQUENCE seqcx_datavsl INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_datavsl
(
id              INT                               NOT NULL PRIMARY KEY  ,
sys             VARCHAR(32)                       NOT NULL,
name            VARCHAR(32)                       NOT NULL,
type            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/

CREATE SEQUENCE seqcx_tabcfg INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_tabcfg
(
id              INT                               NOT NULL PRIMARY KEY  ,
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


CREATE SEQUENCE seqcx_validator INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_validator
(
id              INT                               NOT NULL PRIMARY KEY  ,
name            VARCHAR(32)                       NOT NULL,
params          VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/

CREATE SEQUENCE seqcx_feedback INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_feedback
(
id              INT                              NOT NULL PRIMARY KEY  ,
userid          INT                              NOT NULL,
username        VARCHAR(32)                      NOT NULL,
contact         VARCHAR(64)                      NOT NULL,
rq              DATETIME                         NOT NULL,
title           VARCHAR(256)                     NOT NULL,
content         TEXT                                 NULL,
state           INT                              NOT NULL,
solution        VARCHAR(256)                         NULL,
replyid         INT                   DEFAULT 0  NOT NULL,
replyname       VARCHAR(32)                          NULL,
replyrq         DATETIME                             NULL,
memo            VARCHAR(256)                         NULL
);/**/

CREATE SEQUENCE seqcx_resval INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
CREATE TABLE cx_resval
(
id              INT                               NOT NULL PRIMARY KEY   ,
sys             VARCHAR(32)                       NOT NULL,
type            VARCHAR(64)                       NOT NULL,
flds            VARCHAR(512)                      NOT NULL,
cata            VARCHAR(32)                           NULL,
memo            VARCHAR(128)                          NULL
);/**/

CREATE SEQUENCE seqcx_sysds INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
create table cx_sysds
(
    id       INT              NOT NULL PRIMARY KEY,
    no       varchar(32),
    src_type INT,
    params   varchar(255),
    memo     varchar(255),
    namec    varchar(64),
    dbms     varchar(32),
    dbo      varchar(32)
);/**/

CREATE SEQUENCE seqcx_dataset INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
create table cx_dataset
(
    id          int    NOT NULL PRIMARY KEY AUTO_INCREMENT,
    no          varchar(32),
    namec       varchar(32),
    glno        varchar(32),
    disporder   smallint,
    src_type    varchar(32),
    datasource  varchar(32),
    params      varchar(256),
    memo        varchar(256)
);/**/

CREATE SEQUENCE seqcx_datafld INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
create table cx_datafld
(
    id          int    NOT NULL PRIMARY KEY,
    dataset     varchar(32),
    colname     varchar(32),
    namec       varchar(32),
    isnum       smallint,
    disporder   smallint,
    disptype    varchar(32),
    params      varchar(32)
);/**/

CREATE SEQUENCE seqcx_role_rootdir INCREMENT BY 1 MINVALUE 1 START WITH 1;/**/
create table cx_role_rootdir
(
    id         INT  NOT NULL PRIMARY KEY,
    roleid     INT,
    major      INT,
    minor      INT,
    eid        INT,
    type       INT,
    objectid   VARCHAR(128)
);/**/

