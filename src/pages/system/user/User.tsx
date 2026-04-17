import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Space,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { getUserList, addUser, updateUser, deleteUser, type UserRecord } from '@/api/user';

const User = () => {
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageNum: 1, pageSize: 10, total: 0 });
  const [searchParams, setSearchParams] = useState<{ username?: string; phonenumber?: string; status?: number }>({});

  // 获取用户列表
  const fetchUsers = async (pageNum = 1, pageSize = 10, params?: { username?: string; phonenumber?: string; status?: number }) => {
    try {
      setTableLoading(true);
      const searchValues = params || searchParams;
      const response = await getUserList({ pageNum, pageSize, ...searchValues });
      setUsers(response.rows);
      setPagination({ pageNum, pageSize, total: response.total });
    } catch (error) {
      console.error('获取用户列表失败:', error);
    } finally {
      setTableLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    fetchUsers();
  }, []);

  const columns: TableColumnsType<UserRecord> = [
    {
      title: '用户编号',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '用户名称',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '用户昵称',
      dataIndex: 'nickName',
      key: 'nickName',
      width: 120,
    },
    {
      title: '部门',
      dataIndex: 'dept',
      key: 'dept',
      width: 120,
    },
    {
      title: '手机号码',
      dataIndex: 'phonenumber',
      key: 'phonenumber',
      width: 130,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: number) => (
        <Switch checked={status === 0} disabled />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Popconfirm
              title="删除用户"
              description="确定删除该用户吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button danger size="small" icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: UserRecord) => {
    setEditingUser(record);
    form.setFieldsValue({
      username: record.username,
      nickName: record.nickName,
      email: record.email,
      phonenumber: record.phonenumber,
      sex: record.sex,
      status: record.status === 0,
      dept: record.dept,
      remark: record.remark,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteUser(id);
      message.success('删除成功');
      fetchUsers(pagination.pageNum, pagination.pageSize);
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (editingUser) {
        await updateUser({
          ...editingUser,
          ...values,
          status: values.status ? 0 : 1,
        });
        message.success('编辑成功');
      } else {
        await addUser({
          ...values,
          status: values.status ? 0 : 1,
        });
        message.success('添加成功');
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchUsers(pagination.pageNum, pagination.pageSize);
    } catch (error) {
      console.error('操作失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (values: any) => {
    const { username, phonenumber, status } = values;
    const params = { username, phonenumber, status };
    setSearchParams(params);
    fetchUsers(1, pagination.pageSize, params);
  };

  const handleReset = () => {
    searchForm.resetFields();
    setSearchParams({});
    fetchUsers(1, pagination.pageSize, {});
  };

  const handleExport = () => {
    message.success('导出成功');
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card style={{ marginBottom: '24px' }}>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
          style={{ marginBottom: '16px' }}
        >
          <Form.Item name="username" label="用户名称">
            <Input placeholder="请输入用户名称" />
          </Form.Item>
          <Form.Item name="phonenumber" label="手机号码">
            <Input placeholder="请输入手机号码" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="请选择状态" style={{ width: 120 }} allowClear>
              <Select.Option value={0}>正常</Select.Option>
              <Select.Option value={1}>停用</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              搜索
            </Button>
          </Form.Item>
          <Form.Item>
            <Button onClick={handleReset}>重置</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增
            </Button>
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={() => fetchUsers(pagination.pageNum, pagination.pageSize)}>
              刷新
            </Button>
          </Col>
          <Col>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出
            </Button>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={tableLoading}
          pagination={{
            current: pagination.pageNum,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total: number) => `共 ${total} 条`,
            onChange: (page, pageSize) => fetchUsers(page, pageSize, searchParams),
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        width={600}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" autoComplete="off">
          <Form.Item
            name="username"
            label="用户名称"
            rules={[{ required: true, message: '请输入用户名称' }]}
          >
            <Input placeholder="请输入用户名称" disabled={!!editingUser} />
          </Form.Item>

          <Form.Item
            name="nickName"
            label="用户昵称"
            rules={[{ required: true, message: '请输入用户昵称' }]}
          >
            <Input placeholder="请输入用户昵称" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}>
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phonenumber"
                label="手机号码"
                rules={[{ pattern: /^1[3-9]\d{9}$/, message: '手机号码格式不正确' }]}
              >
                <Input placeholder="请输入手机号码" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sex" label="性别">
                <Select placeholder="请选择性别">
                  <Select.Option value="0">男</Select.Option>
                  <Select.Option value="1">女</Select.Option>
                  <Select.Option value="2">未知</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="dept" label="部门">
                <Select placeholder="请选择部门">
                  <Select.Option value="研发部门">研发部门</Select.Option>
                  <Select.Option value="测试部门">测试部门</Select.Option>
                  <Select.Option value="运维部门">运维部门</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="status" label="状态" valuePropName="checked">
            <Switch checkedChildren="正常" unCheckedChildren="停用" />
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <Input.TextArea placeholder="请输入备注" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default User;
