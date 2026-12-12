
CREATE UNIQUE INDEX cx_sysdef_sys         ON cx_sysdef(sys);/**/

CREATE UNIQUE INDEX cx_syscfg_sysno       ON cx_syscfg(sys,no);/**/

CREATE UNIQUE INDEX cx_syscache_uk        ON cx_syscache(sys,tabname);/**/

CREATE UNIQUE INDEX cx_entity_name        ON cx_entity(name);/**/
CREATE UNIQUE INDEX cx_entity_majmin      ON cx_entity(major,minor);/**/

CREATE        INDEX cx_fld_sys            ON cx_fld(sys);/**/
CREATE UNIQUE INDEX cx_fld_tabcol         ON cx_fld(tabname,colname);/**/

CREATE        INDEX cx_fldvalue_sys       ON cx_fldvalue(sys);/**/
CREATE UNIQUE INDEX cx_fldvalue_tabcoldb  ON cx_fldvalue(tabname,colname,dbvalue);/**/

CREATE UNIQUE INDEX cx_plugin_sysname     ON cx_plugin(sys,name);/**/

CREATE UNIQUE INDEX cx_func_sysname       ON cx_func(sys,name);/**/

CREATE UNIQUE INDEX cx_organ_code         ON cx_organ(code);/**/

CREATE UNIQUE INDEX cx_user_no            ON cx_user(no);/**/
CREATE        INDEX cx_user_state         ON cx_user(state);/**/

CREATE        INDEX cx_userdep_userid     ON cx_userdep(userid);/**/
CREATE        INDEX cx_userdep_organid    ON cx_userdep(organid);/**/
CREATE        INDEX cx_userdep_position   ON cx_userdep(position);/**/
CREATE UNIQUE INDEX cx_userdep_uk         ON cx_userdep(organid,userid);/**/

CREATE UNIQUE INDEX cx_sysuser_no         ON cx_sysuser(no);/**/

CREATE UNIQUE INDEX cx_depadm_id0userid   ON cx_depadm(id0,userid);/**/

CREATE        INDEX cx_sysrole_creator    ON cx_sysrole(creator);/**/
CREATE        INDEX cx_sysrole_uk         ON cx_sysrole(sys,name);/**/

CREATE        INDEX cx_userrole_user      ON cx_userrole(userid);/**/
CREATE        INDEX cx_userrole_role      ON cx_userrole(roleid);/**/
CREATE        INDEX cx_userrole_sys       ON cx_userrole(sys);/**/
CREATE        INDEX cx_userrole_vry       ON cx_userrole(vry);/**/

CREATE        INDEX cx_sysroleobj_role    ON cx_sysroleobj(roleid);/**/
CREATE        INDEX cx_sysroleobj_sys     ON cx_sysroleobj(sys);/**/
CREATE        INDEX cx_sysroleobj_type    ON cx_sysroleobj(type);/**/

CREATE UNIQUE INDEX cx_sysgroup_no        ON cx_sysgroup(no);/**/

CREATE        INDEX cx_usergroup_user     ON cx_usergroup(userid);/**/
CREATE        INDEX cx_usergroup_group    ON cx_usergroup(groupid);/**/
CREATE UNIQUE INDEX cx_usergroup_ukey     ON cx_usergroup(userid,groupid);/**/


CREATE        INDEX cx_resrel_zymmid      ON cx_resrel(zy_major,zy_minor,zy_id);/**/
CREATE        INDEX cx_resrel_glmmid      ON cx_resrel(gl_major,gl_minor,gl_id);/**/

CREATE        INDEX cx_maplayer_sys       ON cx_maplayer(sys);/**/
CREATE UNIQUE INDEX cx_maplayer_code      ON cx_maplayer(code);/**/

CREATE UNIQUE INDEX cx_mapservice_name    ON cx_mapservice(name);/**/

CREATE        INDEX cx_viewport_sys       ON cx_viewport(sys);/**/

CREATE UNIQUE INDEX cx_region_no          ON cx_region(no);/**/

CREATE UNIQUE INDEX cx_layer_code         ON cx_layer(code);/**/

CREATE        INDEX cx_mapara_layer       ON cx_mapara(layer);/**/
CREATE UNIQUE INDEX cx_mapara_layerexp    ON cx_mapara(layer,exp);/**/

CREATE        INDEX cx_media_en           ON cx_media(major,minor,entityid);/**/
CREATE        INDEX cx_media_dirid        ON cx_media(dirid);/**/

CREATE UNIQUE INDEX cx_urlmap_name        ON cx_urlmap(name);/**/

CREATE UNIQUE INDEX cx_sqlexp_name        ON cx_sqlexp(name);/**/

CREATE UNIQUE INDEX cx_sqlpro_name        ON cx_sqlpro(name);/**/

CREATE UNIQUE INDEX cx_authexp_tab        ON cx_authexp(tab);/**/

CREATE UNIQUE INDEX cx_authett_tab        ON cx_authett(tab);/**/

CREATE        INDEX cx_cmdtool_sys        ON cx_cmdtool(sys);/**/
CREATE        INDEX cx_cmdtool_node       ON cx_cmdtool(node);/**/

CREATE        INDEX cx_resdir_sys         ON cx_resdir(sys);/**/
CREATE        INDEX cx_resdir_node        ON cx_resdir(node);/**/

CREATE UNIQUE INDEX cx_userhabit_ukn      ON cx_userhabit(sys,userid,no);/**/

CREATE        INDEX cx_docdir_typeid      ON cx_docdir(type,entityid);/**/
CREATE        INDEX cx_docdir_glid        ON cx_docdir(glid);/**/

CREATE        INDEX cx_docdirtmpl_type    ON cx_docdirtmpl(type);/**/

CREATE        INDEX cx_smsconfig_no       ON cx_smsconfig(no);/**/

CREATE        INDEX cx_train_dirid        ON cx_train(dirid);/**/

CREATE UNIQUE INDEX cx_datafmt_sysname    ON cx_datafmt(sys,name);/**/

CREATE UNIQUE INDEX cx_datavsl_sysname    ON cx_datavsl(sys,name);/**/

CREATE UNIQUE INDEX cx_tabcfg_name        ON cx_tabcfg(name);/**/

CREATE UNIQUE INDEX cx_sequence_name      ON cx_sequence(name);/**/

CREATE UNIQUE INDEX cx_validator_name     ON cx_validator(name);/**/

CREATE        INDEX cx_feedback_userid    ON cx_feedback(userid);/**/

CREATE UNIQUE INDEX cx_resval_type        ON cx_resval(type);/**/

CREATE UNIQUE INDEX cx_update_nv          ON cx_update(no,version);/**/

CREATE        INDEX cx_update_his_no      ON cx_update_his(no);/**/


CREATE UNIQUE INDEX cx_procgrp_ukey     ON cx_procgrp(sys,name);/**/

CREATE UNIQUE INDEX cx_procs_ukey       ON cx_procs(sys,prockey);/**/

CREATE UNIQUE INDEX cx_delegate_ukey    ON cx_delegate(owner,prockey);/**/
CREATE        INDEX cx_delegate_query5  ON cx_delegate(owner,inuse,prockey,sdate,edate);/**/

CREATE UNIQUE INDEX cx_procassi_ukey    ON cx_procassi(name,fld1,val1,fld2,val2,fld3,val3);/**/

CREATE        INDEX cx_proccomp_userno  ON cx_proccomp(userno);/**/

CREATE UNIQUE INDEX cx_seqbill_name     ON cx_seqbill(name);/**/
