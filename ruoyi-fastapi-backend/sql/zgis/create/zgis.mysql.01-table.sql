CREATE TABLE cx_sysdef
(
    id        INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       SMALLINT           NOT NULL,
    namec     VARCHAR(64) NULL,
    disporder SMALLINT DEFAULT 0 NOT NULL
);/**/


CREATE TABLE cx_syscfg
(
    id    INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys   VARCHAR(24)   NOT NULL,
    no    VARCHAR(32)   NOT NULL,
    namec VARCHAR(32) NULL,
    value VARCHAR(1024) NOT NULL,
    cata  VARCHAR(32) NULL,
    memo  VARCHAR(256) NULL
);/**/


CREATE TABLE cx_syscache
(
    id      INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys     VARCHAR(24)  NOT NULL,
    tabname VARCHAR(32)  NOT NULL,
    exp     VARCHAR(128) NOT NULL,
    cata    VARCHAR(32) NULL,
    exfld   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_entity
(
    id      INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name    VARCHAR(32)        NOT NULL,
    namec   VARCHAR(32) NULL,
    type    SMALLINT           NOT NULL,
    major   SMALLINT           NOT NULL,
    minor   SMALLINT           NOT NULL,
    domains SMALLINT DEFAULT 0 NOT NULL,
    tabgrp  VARCHAR(64) NULL,
    glmaj   SMALLINT           NOT NULL,
    glmin   SMALLINT           NOT NULL,
    log     TINYINT  DEFAULT 0 NOT NULL,
    loc     VARCHAR(64) NULL
);/**/


CREATE TABLE cx_fld
(
    id        INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       VARCHAR(24)       NOT NULL,
    tabname   VARCHAR(32)       NOT NULL,
    colname   VARCHAR(32)       NOT NULL,
    namec     VARCHAR(64) NULL,
    disptype  SMALLINT          NOT NULL,
    isnum     TINYINT           NOT NULL,
    disporder SMALLINT          NOT NULL,
    newedit   TINYINT           NOT NULL,
    editable  TINYINT           NOT NULL,
    nullable  TINYINT           NOT NULL,
    defval    VARCHAR(32) NULL,
    qrylevel  TINYINT DEFAULT 1 NOT NULL,
    grasyn    VARCHAR(6) NULL,
    params    VARCHAR(128) NULL,
    memo      VARCHAR(256) NULL
);/**/


CREATE TABLE cx_fldvalue
(
    id        INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       VARCHAR(24) NOT NULL,
    tabname   VARCHAR(32) NOT NULL,
    colname   VARCHAR(32) NOT NULL,
    disporder SMALLINT    NOT NULL,
    dbvalue   VARCHAR(32) NOT NULL,
    dispc     VARCHAR(256) NULL,
    disp      VARCHAR(32) NULL
);/**/


CREATE TABLE cx_plugin
(
    id        INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       VARCHAR(24)       NOT NULL,
    name      VARCHAR(64)       NOT NULL,
    namec     VARCHAR(64) NULL,
    container VARCHAR(32) NULL,
    defchild  VARCHAR(32) NULL,
    uitype    SMALLINT          NOT NULL,
    runn      TINYINT DEFAULT 0 NOT NULL,
    url       VARCHAR(64)       NOT NULL,
    cata      VARCHAR(32) NULL,
    icon      VARCHAR(32) NULL,
    uicfg     VARCHAR(128) NULL,
    button    VARCHAR(512) NULL,
    params    VARCHAR(1024) NULL
);/**/


CREATE TABLE cx_func
(
    id        INT      NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       SMALLINT NOT NULL,
    name      VARCHAR(64) NULL,
    namec     VARCHAR(64) NULL,
    grp       VARCHAR(64) NULL,
    disporder SMALLINT NOT NULL,
    plugin    VARCHAR(32) NULL,
    icon      VARCHAR(32) NULL,
    target    VARCHAR(32) NULL,
    params    VARCHAR(128) NULL,
    memo      VARCHAR(256) NULL
);/**/


CREATE TABLE cx_organ
(
    id    INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    glid  INT         NOT NULL,
    code  VARCHAR(32) NOT NULL,
    namec VARCHAR(64) NULL
);/**/


CREATE TABLE cx_user
(
    id      INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    glid    INT               NOT NULL,
    creator INT     DEFAULT 0 NOT NULL,
    no      VARCHAR(32)       NOT NULL,
    name    VARCHAR(32)       NOT NULL,
    email   VARCHAR(128) NULL,
    cell    VARCHAR(64) NULL,
    jjlxr   VARCHAR(32) NULL,
    jjlxdh  VARCHAR(64) NULL,
    state   TINYINT DEFAULT 0 NOT NULL
);/**/


CREATE TABLE cx_userdep
(
    id        INT                        NOT NULL PRIMARY KEY AUTO_INCREMENT,
    userid    INT                        NOT NULL REFERENCES cx_user (id),
    organid   INT                        NOT NULL REFERENCES cx_organ (id),
    username  VARCHAR(32)                NOT NULL,
    organname VARCHAR(32)                NOT NULL,
    position  VARCHAR(32) DEFAULT '员工' NOT NULL
);/**/


CREATE TABLE cx_sysuser
(
    id       INT         NOT NULL PRIMARY KEY,
    no       VARCHAR(32) NOT NULL,
    name     VARCHAR(32) NOT NULL,
    password VARCHAR(64) NOT NULL,
    imei     VARCHAR(64) NULL
);/**/


CREATE TABLE cx_depadm
(
    id       INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    id0      INT               NOT NULL REFERENCES cx_organ (id),
    type     TINYINT DEFAULT 0 NOT NULL,
    userid   INT               NOT NULL,
    userno   VARCHAR(32)       NOT NULL,
    username VARCHAR(32)       NOT NULL
);/**/


CREATE TABLE cx_sysrole
(
    id        INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    glid      INT                NOT NULL,
    creator   INT      DEFAULT 0 NOT NULL,
    type      SMALLINT           NOT NULL,
    name      VARCHAR(32)        NOT NULL,
    sys       SMALLINT           NOT NULL,
    vry       TINYINT  DEFAULT 0 NOT NULL,
    disporder SMALLINT DEFAULT 0 NOT NULL,
    memo      VARCHAR(256) NULL
);/**/


CREATE TABLE cx_userrole
(
    id     INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    userid INT               NOT NULL REFERENCES cx_user (id),
    roleid INT               NOT NULL REFERENCES cx_sysrole (id),
    sys    SMALLINT          NOT NULL,
    vry    TINYINT DEFAULT 0 NOT NULL
);/**/


CREATE TABLE cx_sysroleobj
(
    id       INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys      SMALLINT           NOT NULL,
    roleid   INT      DEFAULT 0 NOT NULL REFERENCES cx_sysrole (id),
    type     SMALLINT           NOT NULL,
    major    SMALLINT DEFAULT 0 NOT NULL,
    minor    SMALLINT DEFAULT 0 NOT NULL,
    objectid VARCHAR(64) NULL,
    opertype VARCHAR(128) NULL
);/**/


CREATE TABLE cx_sysgroup
(
    id   INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    no   VARCHAR(32) NOT NULL,
    name VARCHAR(32) NOT NULL,
    memo VARCHAR(32) NULL
);/**/


CREATE TABLE cx_usergroup
(
    id      INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
    userid  INT NOT NULL REFERENCES cx_user (id),
    groupid INT NOT NULL REFERENCES cx_sysgroup (id)
);/**/


CREATE TABLE cx_resrel
(
    id       INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    zy_major SMALLINT           NOT NULL,
    zy_minor SMALLINT           NOT NULL,
    zy_id    INT                NOT NULL,
    gl_major SMALLINT           NOT NULL,
    gl_minor SMALLINT           NOT NULL,
    gl_id    INT                NOT NULL,
    type     SMALLINT           NOT NULL,
    idx      SMALLINT DEFAULT 1 NOT NULL,
    memo     VARCHAR(128) NULL
);/**/


CREATE TABLE cx_maplayer
(
    id        INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       VARCHAR(24)        NOT NULL,
    code      VARCHAR(64)        NOT NULL,
    namec     VARCHAR(64) NULL,
    glcode    VARCHAR(64) NULL,
    grp_code  VARCHAR(64) NULL,
    type      VARCHAR(12) NULL,
    disporder SMALLINT DEFAULT 0 NOT NULL,
    visible   SMALLINT DEFAULT 1 NOT NULL,
    zooms     SMALLINT DEFAULT 0 NOT NULL,
    zoome     SMALLINT DEFAULT 0 NOT NULL,
    svr_name  VARCHAR(32) NULL,
    strategy  VARCHAR(64) NULL,
    memo      VARCHAR(32) NULL
);/**/


CREATE TABLE cx_mapservice
(
    id       INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name     VARCHAR(64) NOT NULL,
    namec    VARCHAR(64) NULL,
    maptype  VARCHAR(16) NOT NULL,
    platform VARCHAR(32) NULL,
    url      VARCHAR(128) NULL,
    layer    VARCHAR(64) NULL,
    crs      VARCHAR(64) NULL,
    format   VARCHAR(64) NULL,
    params   VARCHAR(1024) NULL,
    memo     VARCHAR(32) NULL
);/**/


CREATE TABLE cx_viewport
(
    id          INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys         VARCHAR(24) NOT NULL,
    region      VARCHAR(24) NULL,
    center      VARCHAR(64) NULL,
    extent      VARCHAR(64) NULL,
    orientation VARCHAR(64) NULL,
    viewer      VARCHAR(256) NULL,
    fly         VARCHAR(128) NULL,
    levels      VARCHAR(256) NULL,
    memo        VARCHAR(32) NULL
);/**/


CREATE TABLE cx_region
(
    id    INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    glid  INT DEFAULT 0 NOT NULL,
    no    VARCHAR(32)   NOT NULL,
    name  VARCHAR(32) NULL,
    namec VARCHAR(32) NULL,
    coor  VARCHAR(512) NULL
);/**/


CREATE TABLE cx_layer
(
    id        INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    code      VARCHAR(24)        NOT NULL,
    namec     VARCHAR(32) NULL,
    glcode    VARCHAR(24) NULL,
    disporder SMALLINT DEFAULT 0 NOT NULL,
    major     SMALLINT DEFAULT 0 NOT NULL,
    minor     SMALLINT DEFAULT 0 NOT NULL,
    exp       VARCHAR(64) NULL,
    visible   SMALLINT DEFAULT 1 NOT NULL,
    zooms     SMALLINT DEFAULT 0 NOT NULL,
    zoome     SMALLINT DEFAULT 0 NOT NULL,
    render    VARCHAR(128) NULL,
    func      VARCHAR(64) NULL,
    memo      VARCHAR(128) NULL
);/**/


CREATE TABLE cx_mapara
(
    id            INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    layer         VARCHAR(24) NOT NULL,
    exp           VARCHAR(128) NULL,
    icon          VARCHAR(64) NULL,
    model         VARCHAR(64) NULL,
    size          VARCHAR(32) NULL,
    scale         VARCHAR(24) DEFAULT '[1,1,1]' NULL,
    outline_color VARCHAR(24) NULL,
    outline_w     SMALLINT    DEFAULT 0 NULL,
    material      VARCHAR(128) NULL,
    params        VARCHAR(256) NULL,
    memo          VARCHAR(128) NULL
);/**/


CREATE TABLE cx_loginlog
(
    id       INT                     NOT NULL PRIMARY KEY AUTO_INCREMENT,
    userid   INT                     NOT NULL,
    username VARCHAR(32)             NOT NULL,
    intime   TIMESTAMP DEFAULT NOW() NOT NULL,
    outtime  TIMESTAMP NULL,
    userip   VARCHAR(32) NULL
);/**/


CREATE TABLE cx_operlog
(
    id        INT                     NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       SMALLINT  DEFAULT 0     NOT NULL,
    major     SMALLINT                NOT NULL,
    minor     SMALLINT                NOT NULL,
    entityid  INT                     NOT NULL,
    userid    INT                     NOT NULL,
    username  VARCHAR(32)             NOT NULL,
    opertype  SMALLINT                NOT NULL,
    opertime  TIMESTAMP DEFAULT NOW() NOT NULL,
    entityatt TEXT NULL
);/**/

CREATE TABLE cx_media
(
    id         INT                     NOT NULL PRIMARY KEY AUTO_INCREMENT,
    major      SMALLINT                NOT NULL,
    minor      SMALLINT                NOT NULL,
    entityid   INT                     NOT NULL,
    mode       SMALLINT                NOT NULL,
    filename   VARCHAR(256)            NOT NULL,
    title      VARCHAR(64) NULL,
    uperson    VARCHAR(32)             NOT NULL,
    udate      TIMESTAMP DEFAULT NOW() NOT NULL,
    filelength BIGINT    DEFAULT 0     NOT NULL,
    thumbnail  SMALLINT  DEFAULT 0     NOT NULL,
    preview    VARCHAR(64) NULL,
    task       VARCHAR(32) NULL,
    bustype    VARCHAR(32) NULL,
    dirid      INT       DEFAULT 0     NOT NULL,
    memo       VARCHAR(128) NULL
);/**/


CREATE TABLE cx_urlmap
(
    id   INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(32)  NOT NULL,
    url  VARCHAR(128) NOT NULL,
    memo VARCHAR(128) NULL
);/**/


CREATE TABLE cx_usersql
(
    id       INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    keyno    VARCHAR(32) NOT NULL,
    name     VARCHAR(32) NOT NULL,
    colname  VARCHAR(256) NULL,
    coltype  VARCHAR(256) NULL,
    sqlstr   VARCHAR(4000) NULL,
    sqlcnt   VARCHAR(4000) NULL,
    paratype VARCHAR(256) NULL
);/**/


CREATE TABLE cx_coderule
(
    id    INT      NOT NULL PRIMARY KEY AUTO_INCREMENT,
    major SMALLINT NOT NULL,
    minor SMALLINT NOT NULL,
    name  VARCHAR(32) NULL,
    rule  VARCHAR(80) NULL,
    memo  VARCHAR(64) NULL
);/**/


CREATE TABLE cx_sqlexp
(
    id     INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name   VARCHAR(32) NOT NULL,
    cata   VARCHAR(32) NULL,
    tab    VARCHAR(32) NULL,
    tables VARCHAR(64) NULL,
    exp    TEXT        NOT NULL,
    types  VARCHAR(64) NULL,
    vals   VARCHAR(256) NULL,
    cols   VARCHAR(512) NULL,
    sep    VARCHAR(16) NULL,
    memo   VARCHAR(256) NULL
);/**/


CREATE TABLE cx_sqlpro
(
    id    INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name  VARCHAR(32) NOT NULL,
    cata  VARCHAR(32) NULL,
    pro   VARCHAR(32) NOT NULL,
    types VARCHAR(64) NULL,
    vals  VARCHAR(256) NULL,
    cols  VARCHAR(512) NULL,
    sep   VARCHAR(16) NULL,
    tab   VARCHAR(32) NOT NULL,
    oper  VARCHAR(32) NOT NULL,
    memo  VARCHAR(256) NULL
);/**/


CREATE TABLE cx_authexp
(
    id     INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    tab    VARCHAR(32) NULL,
    prio   TINYINT DEFAULT 0 NOT NULL,
    name   VARCHAR(64)       NOT NULL,
    expadd VARCHAR(256) NULL,
    expdel VARCHAR(256) NULL,
    expupd VARCHAR(256) NULL,
    expqry VARCHAR(256) NULL,
    memo   VARCHAR(256) NULL
);/**/


CREATE TABLE cx_authett
(
    id    INT                NOT NULL PRIMARY KEY AUTO_INCREMENT,
    tab   VARCHAR(32)        NOT NULL,
    namec VARCHAR(32) NULL,
    grp   VARCHAR(32) NULL,
    ord   SMALLINT DEFAULT 0 NOT NULL,
    oper1 VARCHAR(8) NULL,
    opern VARCHAR(8) NULL,
    memo  VARCHAR(256) NULL
);/**/


CREATE TABLE cx_ruletab
(
    id   INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    tab  VARCHAR(32)  NOT NULL,
    evt  VARCHAR(8)   NOT NULL,
    exp  VARCHAR(256) NOT NULL,
    msg  VARCHAR(256) NULL,
    code VARCHAR(1024) NULL,
    func VARCHAR(64) NULL,
    memo VARCHAR(256) NULL
);/**/


CREATE TABLE cx_cmdtool
(
    id     INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys    VARCHAR(24) NOT NULL,
    node   VARCHAR(32) NOT NULL,
    name   VARCHAR(32) NULL,
    namec  VARCHAR(64) NULL,
    grp    VARCHAR(32) NULL,
    ord    SMALLINT    NOT NULL,
    plugin VARCHAR(32) NULL,
    icon   VARCHAR(32) NULL,
    disp   VARCHAR(128) NULL,
    enable VARCHAR(128) NULL,
    target VARCHAR(32) NULL,
    params VARCHAR(256) NULL,
    uicfg  VARCHAR(128) NULL,
    cata   VARCHAR(32) NULL,
    memo   VARCHAR(256) NULL
);/**/


CREATE TABLE cx_resdir
(
    id        INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys       VARCHAR(24)       NOT NULL,
    node      VARCHAR(32)       NOT NULL,
    name      VARCHAR(32)       NOT NULL,
    grp       VARCHAR(32) NULL,
    ord       TINYINT DEFAULT 0 NOT NULL,
    type      VARCHAR(16)       NOT NULL,
    idval     VARCHAR(64) NULL,
    label     VARCHAR(64) NULL,
    srctype   VARCHAR(32)       NOT NULL,
    recursive TINYINT DEFAULT 0 NOT NULL,
    source    VARCHAR(256) NULL,
    rootexp   VARCHAR(256) NULL,
    childexp  VARCHAR(256) NULL,
    orderby   VARCHAR(64) NULL,
    cache     VARCHAR(64) NULL,
    icon      VARCHAR(64) NULL,
    plugs     VARCHAR(32) NULL,
    value     VARCHAR(64)       NOT NULL,
    params    VARCHAR(256) NULL,
    memo      VARCHAR(128) NULL
);/**/


CREATE TABLE cx_userhabit
(
    id     INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys    SMALLINT    NOT NULL,
    userid INT         NOT NULL,
    no     VARCHAR(32) NOT NULL,
    value  TEXT NULL,
    memo   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_docrecyb
(
    id         INT                     NOT NULL PRIMARY KEY,
    major      SMALLINT                NOT NULL,
    minor      SMALLINT                NOT NULL,
    entityid   INT                     NOT NULL,
    mode       SMALLINT                NOT NULL,
    filename   VARCHAR(256)            NOT NULL,
    title      VARCHAR(64) NULL,
    uperson    VARCHAR(32)             NOT NULL,
    udate      TIMESTAMP DEFAULT NOW() NOT NULL,
    filelength BIGINT    DEFAULT 0     NOT NULL,
    thumbnail  SMALLINT  DEFAULT 0     NOT NULL,
    preview    VARCHAR(64) NULL,
    task       VARCHAR(32) NULL,
    bustype    VARCHAR(32) NULL,
    dirid      INT       DEFAULT 0     NOT NULL,
    memo       VARCHAR(128) NULL,
    dperson    VARCHAR(32)             NOT NULL,
    dreason    VARCHAR(64) NULL,
    ddate      TIMESTAMP DEFAULT NOW() NOT NULL
);/**/


CREATE TABLE cx_docdir
(
    id       INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    glid     INT DEFAULT 0 NOT NULL,
    name     VARCHAR(32) NULL,
    namec    VARCHAR(64)   NOT NULL,
    type     VARCHAR(32)   NOT NULL,
    entityid INT DEFAULT 0 NOT NULL
);/**/


CREATE TABLE cx_docdirtmpl
(
    id     INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    type   VARCHAR(32) NOT NULL,
    name   VARCHAR(32) NULL,
    namec  VARCHAR(64) NOT NULL,
    glname VARCHAR(32) NULL
);/**/


CREATE TABLE cx_smsconfig
(
    id       INT               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    no       VARCHAR(32)       NOT NULL,
    name     VARCHAR(64)       NOT NULL,
    signname VARCHAR(64)       NOT NULL,
    template VARCHAR(64)       NOT NULL,
    params   VARCHAR(256) NULL,
    type     TINYINT DEFAULT 1 NOT NULL,
    memo     VARCHAR(512)      NOT NULL
);/**/


CREATE TABLE cx_train
(
    id      INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    dirid   INT           NOT NULL,
    title   VARCHAR(128)  NOT NULL,
    dir     VARCHAR(128)  NOT NULL,
    type    VARCHAR(32)   NOT NULL,
    intro   VARCHAR(512)  NOT NULL,
    preview VARCHAR(128)  NOT NULL,
    width   INT DEFAULT 0 NOT NULL,
    height  INT DEFAULT 0 NOT NULL,
    length  INT DEFAULT 0 NOT NULL,
    memo    VARCHAR(256) NULL
);/**/


CREATE TABLE cx_datafmt
(
    id     INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys    VARCHAR(32)  NOT NULL,
    name   VARCHAR(32)  NOT NULL,
    type   VARCHAR(32)  NOT NULL,
    params VARCHAR(512) NOT NULL,
    cata   VARCHAR(32) NULL,
    memo   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_datavsl
(
    id     INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys    VARCHAR(32)  NOT NULL,
    name   VARCHAR(32)  NOT NULL,
    type   VARCHAR(32)  NOT NULL,
    params VARCHAR(512) NOT NULL,
    cata   VARCHAR(32) NULL,
    memo   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_tabcfg
(
    id     INT         NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys    VARCHAR(64) NOT NULL,
    name   VARCHAR(32) NOT NULL,
    tab    VARCHAR(32) NOT NULL,
    flds   VARCHAR(2048) NULL,
    disp   VARCHAR(512) NULL,
    hide   VARCHAR(512) NULL,
    exp    VARCHAR(128) NULL,
    noexp  VARCHAR(128) NULL,
    rang   VARCHAR(128) NULL,
    norang VARCHAR(128) NULL,
    params VARCHAR(512) NULL,
    visual VARCHAR(128) NULL,
    nocol  VARCHAR(512) NULL,
    plugs  VARCHAR(32) NULL,
    value  VARCHAR(64) NULL,
    cata   VARCHAR(32) NULL,
    memo   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_sequence
(
    id     INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name   VARCHAR(32)   NOT NULL,
    curval INT DEFAULT 0 NOT NULL
);/**/


CREATE TABLE cx_validator
(
    id     INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name   VARCHAR(32)  NOT NULL,
    params VARCHAR(512) NOT NULL,
    cata   VARCHAR(32) NULL,
    memo   VARCHAR(128) NULL
);/**/


CREATE TABLE cx_feedback
(
    id        INT           NOT NULL PRIMARY KEY AUTO_INCREMENT,
    userid    INT           NOT NULL,
    username  VARCHAR(32)   NOT NULL,
    contact   VARCHAR(64)   NOT NULL,
    rq        DATE          NOT NULL,
    title     VARCHAR(256)  NOT NULL,
    content   TEXT NULL,
    state     TINYINT       NOT NULL,
    solution  VARCHAR(256) NULL,
    replyid   INT DEFAULT 0 NOT NULL,
    replyname VARCHAR(32) NULL,
    replyrq   DATE NULL,
    memo      VARCHAR(256) NULL
);/**/


CREATE TABLE cx_resval
(
    id   INT          NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys  VARCHAR(32)  NOT NULL,
    type VARCHAR(64)  NOT NULL,
    flds VARCHAR(512) NOT NULL,
    cata VARCHAR(32) NULL,
    memo VARCHAR(128) NULL
);/**/


CREATE TABLE cx_update
(
    id         INT              NOT NULL PRIMARY KEY AUTO_INCREMENT,
    no         VARCHAR(32)      NOT NULL,
    version    VARCHAR(32)      NOT NULL,
    minversion VARCHAR(32)      NOT NULL,
    time       TIMESTAMP        NOT NULL,
    build      VARCHAR(32)      NOT NULL,
    url        VARCHAR(512)     NOT NULL,
    len        BIGINT DEFAULT 0 NOT NULL,
    count      BIGINT DEFAULT 0 NOT NULL,
    starttime  TIMESTAMP NULL,
    endtime    TIMESTAMP NULL,
    name       VARCHAR(64) NULL,
    detail     VARCHAR(512) NULL,
    intro      VARCHAR(512) NULL,
    memo       VARCHAR(256) NULL
);/**/


CREATE TABLE cx_update_his
(
    id         INT              NOT NULL PRIMARY KEY AUTO_INCREMENT,
    no         VARCHAR(32)      NOT NULL,
    name       VARCHAR(64)      NOT NULL,
    version    VARCHAR(32)      NOT NULL,
    minversion VARCHAR(32) NULL,
    time       TIMESTAMP        NOT NULL,
    build      VARCHAR(32)      NOT NULL,
    url        VARCHAR(512)     NOT NULL,
    len        BIGINT DEFAULT 0 NOT NULL,
    count      BIGINT DEFAULT 0 NOT NULL,
    starttime  TIMESTAMP NULL,
    endtime    TIMESTAMP NULL,
    detail     VARCHAR(512) NULL,
    intro      VARCHAR(512) NULL,
    memo       VARCHAR(256) NULL
);/**/

create table cx_sysds
(
    id       INT              NOT NULL PRIMARY KEY AUTO_INCREMENT,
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

create table cx_datafld
(
    id          int    NOT NULL PRIMARY KEY AUTO_INCREMENT,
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
    id         INT  NOT NULL PRIMARY KEY AUTO_INCREMENT,
    roleid     INT,
    major      INT,
    minor      INT,
    eid        INT,
    type       INT,
    objectid   VARCHAR(128)
);/**/


CREATE TABLE cx_procgrp
(
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    sys             NUMERIC(5)                        NOT NULL,
    name            VARCHAR(32)                       NOT NULL,
    namec           VARCHAR(64)                       NOT NULL,
    icon            VARCHAR(32)                           NULL,
    disporder       NUMERIC(5)                        NOT NULL,
    glgrp           VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_procs
(
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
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
    hastask         TINYINT         DEFAULT 0         NOT NULL,
    hascomp         TINYINT         DEFAULT 0         NOT NULL,
    attach          TINYINT         DEFAULT 0         NOT NULL,
    icon            VARCHAR(32)                           NULL,
    isstart         TINYINT         DEFAULT 1         NOT NULL,
    mybill          VARCHAR(32)                           NULL,
    form            VARCHAR(64)                           NULL
);/**/



CREATE TABLE cx_delegate
(
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    owner           VARCHAR(32)                       NOT NULL,
    assignee        VARCHAR(32)                       NOT NULL,
    name            VARCHAR(32)                       NOT NULL,
    prockey         VARCHAR(256)                          NULL,
    procname        VARCHAR(64)                           NULL,
    sdate           DATE                              NOT NULL,
    edate           DATE                              NOT NULL,
    inuse           TINYINT         DEFAULT 1         NOT NULL
);/**/



CREATE TABLE cx_procassi
(
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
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
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    instime         TIMESTAMP       DEFAULT NOW()     NOT NULL,
    userno          VARCHAR(32)                       NOT NULL,
    prockey         VARCHAR(32)                       NOT NULL,
    busid           INT                               NOT NULL,
    reason          VARCHAR(128)                          NULL
);/**/



CREATE TABLE cx_seqbill
(
    id              INT                               NOT NULL PRIMARY KEY AUTO_INCREMENT,
    name            VARCHAR(32)                       NOT NULL,
    curtime         VARCHAR(16)                           NULL,
    curval          INT             DEFAULT 1         NOT NULL,
    len             TINYINT                           NOT NULL,
    ptn             VARCHAR(32)                       NOT NULL,
    timptn          VARCHAR(16)                           NULL,
    memo            VARCHAR(64)                           NULL
);/**/