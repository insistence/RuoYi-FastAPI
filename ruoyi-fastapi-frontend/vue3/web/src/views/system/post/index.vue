<template>
  <ManagementList>
    <template #filters>
      <el-form
        :model="queryParams"
        ref="queryRef"
        :inline="true"
        v-show="showSearch"
      >
        <el-form-item
          :label="$t('system:postCode')"
          prop="postCode"
        >
          <el-input
            v-model="queryParams.postCode"
            :placeholder="$t('system:enterPostCode')"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:postName')"
          prop="postName"
        >
          <el-input
            v-model="queryParams.postName"
            :placeholder="$t('system:enterPostName')"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:status')"
          prop="status"
        >
          <el-select
            v-model="queryParams.status"
            :placeholder="$t('system:postStatus')"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="dict in sys_normal_disable"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            icon="Refresh"
            @click="resetQuery"
            >{{ $t('system:reset') }}</el-button
          >
          <el-button
            type="primary"
            icon="Search"
            @click="handleQuery"
            >{{ $t('system:search') }}</el-button
          >
        </el-form-item>
      </el-form>
    </template>

    <template #actions>
      <el-row
        :gutter="10"
        class="mb8"
      >
        <el-col :span="1.5">
          <el-button
            type="primary"
            icon="Plus"
            @click="handleAdd"
            v-hasPermi="['system:post:add']"
            >{{ $t('system:add') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="Edit"
            :disabled="single"
            @click="handleUpdate()"
            v-hasPermi="['system:post:edit']"
            >{{ $t('system:edit') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            icon="Delete"
            :disabled="multiple"
            @click="handleDelete()"
            v-hasPermi="['system:post:remove']"
            >{{ $t('system:delete') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="Download"
            @click="handleExport"
            v-hasPermi="['system:post:export']"
            >{{ $t('system:export') }}</el-button
          >
        </el-col>
        <right-toolbar
          v-model:showSearch="showSearch"
          @queryTable="getList"
        ></right-toolbar>
      </el-row>
    </template>

    <el-table
      v-loading="loading"
      :data="postList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
        align="center"
      />
      <el-table-column
        :label="$t('system:postID')"
        align="center"
        prop="postId"
      />
      <el-table-column
        :label="$t('system:postCode')"
        align="center"
        prop="postCode"
      />
      <el-table-column
        :label="$t('system:postName')"
        align="center"
        prop="postName"
      />
      <el-table-column
        :label="$t('system:postOrder')"
        align="center"
        prop="postSort"
      />
      <el-table-column
        :label="$t('system:status')"
        align="center"
        prop="status"
      >
        <template #default="scope">
          <dict-tag
            :options="sys_normal_disable"
            :value="scope.row.status"
          />
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('system:createdAt')"
        align="center"
        prop="createTime"
        width="180"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('system:actions')"
        width="180"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:post:edit']"
            >{{ $t('system:edit') }}</el-button
          >
          <el-button
            link
            type="primary"
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:post:remove']"
            >{{ $t('system:delete') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改岗位对话框 -->
    <el-dialog
      :title="typeof title === 'function' ? title() : title"
      v-model="open"
      width="500px"
      append-to-body
    >
      <el-form
        ref="postRef"
        :model="form"
        :rules="rules"
        :validate-on-rule-change="false"
        label-width="auto"
      >
        <el-form-item
          :label="$t('system:postName')"
          prop="postName"
        >
          <el-input
            v-model="form.postName"
            :placeholder="$t('system:enterPostName')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:postCode')"
          prop="postCode"
        >
          <el-input
            v-model="form.postCode"
            :placeholder="$t('system:enterCodeName')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:postOrderLabel')"
          prop="postSort"
        >
          <el-input-number
            v-model="form.postSort"
            controls-position="right"
            :min="0"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:postStatus')"
          prop="status"
        >
          <el-radio-group
            :model-value="form.status ?? undefined"
            @update:model-value="
              (value) => {
                if (value === '0' || value === '1') form.status = value
              }
            "
          >
            <el-radio
              v-for="dict in sys_normal_disable"
              :key="dict.value"
              :value="dict.value"
              >{{ dict.label }}</el-radio
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item
          :label="$t('system:remarks')"
          prop="remark"
        >
          <el-input
            v-model="form.remark"
            type="textarea"
            :placeholder="$t('system:enterContent')"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            @click="submitForm"
            >{{ $t('system:confirm') }}</el-button
          >
          <el-button @click="cancel">{{ $t('system:cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </ManagementList>
</template>

<script setup lang="ts" name="Post">
import { reactive, ref, toRefs, useTemplateRef } from 'vue'
import type { FormInstance } from 'element-plus'
import type { Post, PostPageQuery } from '@/types/api/system/post.types'
import modal from '@/plugins/modal'
import { download } from '@/utils/request'
import { useDict } from '@/utils/dict'
import { t } from '@/i18n/adapter'
import { useLocaleForm } from '@/composables/useLocaleForm'
import { listPost, addPost, delPost, getPost, updatePost } from '@/api/system/post'

const formRef = useTemplateRef<FormInstance>('postRef')
const queryRef = useTemplateRef<FormInstance>('queryRef')
useLocaleForm(formRef)
const { sys_normal_disable } = useDict('sys_normal_disable')

const postList = ref<Post[]>([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref<string | (() => string)>('')

const data = reactive({
  form: {} as Post,
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    postCode: undefined,
    postName: undefined,
    status: undefined,
  } satisfies PostPageQuery as PostPageQuery & { pageNum: number; pageSize: number },
  rules: {
    postName: [
      {
        required: true,
        get message() {
          return t('system:postNameIsRequired')
        },
        trigger: 'blur',
      },
    ],
    postCode: [
      {
        required: true,
        get message() {
          return t('system:postCodeIsRequired')
        },
        trigger: 'blur',
      },
    ],
    postSort: [
      {
        required: true,
        get message() {
          return t('system:postOrderIsRequired')
        },
        trigger: 'blur',
      },
    ],
  },
})

const { queryParams, form, rules } = toRefs(data)

/** 查询岗位列表 */
function getList() {
  loading.value = true
  listPost(queryParams.value).then((response) => {
    postList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}
/** 取消按钮 */
function cancel() {
  open.value = false
  reset()
}
/** 表单重置 */
function reset() {
  form.value = {
    postId: undefined,
    postCode: undefined,
    postName: undefined,
    postSort: 0,
    status: '0',
    remark: undefined,
  }
  formRef.value?.resetFields()
}
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields()
  handleQuery()
}
/** 多选框选中数据 */
function handleSelectionChange(selection: Post[]) {
  ids.value = selection.flatMap((item) => (item.postId == null ? [] : [item.postId]))
  single.value = selection.length != 1
  multiple.value = !selection.length
}
/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = () => t('system:addPost')
}
/** 修改按钮操作 */
function handleUpdate(row?: Post) {
  reset()
  const postId = row?.postId ?? ids.value[0]
  if (postId === undefined) return
  getPost(postId).then((response) => {
    form.value = response.data
    open.value = true
    title.value = () => t('system:editPost')
  })
}
/** 提交按钮 */
function submitForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      if (form.value.postId != undefined) {
        updatePost(form.value).then(() => {
          modal.msgSuccess(t('system:updatedSuccessfully'))
          open.value = false
          getList()
        })
      } else {
        addPost(form.value).then(() => {
          modal.msgSuccess(t('system:addedSuccessfully'))
          open.value = false
          getList()
        })
      }
    }
  })
}
/** 删除按钮操作 */
function handleDelete(row?: Post) {
  const postIds = row?.postId ?? ids.value
  modal
    .confirm(t('system:confirmation.deleteIds', { ids: postIds }))
    .then(function () {
      return delPost(postIds)
    })
    .then(() => {
      getList()
      modal.msgSuccess(t('system:deletedSuccessfully'))
    })
    .catch(() => {})
}
/** 导出按钮操作 */
function handleExport() {
  download(
    'system/post/export',
    {
      ...queryParams.value,
    },
    `${t('common:exportFiles.posts')}_${new Date().getTime()}.xlsx`
  )
}

getList()
</script>
