import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Space,
  Typography,
  message,
  Card,
  Empty,
  Spin
} from 'antd';
import { EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useLocation } from 'react-router-dom';

// 课程类型定义
interface Course {
  id: string;
  title: string;
  price: number;
  instructorName: string;
  coverImage: string;
  introduction: string;
  totalDuration: number;
  chapters: Array<{
    id: string;
    title: string;
    sections: Array<{
      id: string;
      title: string;
      duration: number;
      videoFile: string;
    }>;
  }>;
}

const { Title } = Typography;

const CourseList: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // 从localStorage加载课程数据
  const loadCourses = () => {
    try {
      const savedCourses = localStorage.getItem('courses');
      if (savedCourses) {
        setCourses(JSON.parse(savedCourses));
      } else {
        setCourses([]);
      }
    } catch (error) {
      message.error('加载课程数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 每次路由切换到此页面时重新加载
  useEffect(() => {
    loadCourses();
  }, [location.pathname]);

  // 表格列配置
  const columns = [
    {
      title: '课程标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text: string) => <a>{text}</a>
    },
    {
      title: '主讲老师',
      dataIndex: 'instructorName',
      key: 'instructorName'
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `¥${price}`
    },
    {
      title: '总时长',
      dataIndex: 'totalDuration',
      key: 'totalDuration',
      render: (duration: number) => `${duration} 小时`
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Course) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => viewCourse(record)}
          >
            查看
          </Button>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => editCourse(record)}
          >
            编辑
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            size="small"
            onClick={() => deleteCourse(record.id)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ];

  // 查看课程详情
  const viewCourse = (course: Course) => {
    message.info(`查看课程: ${course.title}`);
    // 这里可以实现查看课程详情的逻辑
  };

  // 编辑课程
  const editCourse = (course: Course) => {
    message.info(`编辑课程: ${course.title}`);
    // 这里可以实现编辑课程的逻辑
  };

  // 删除课程
  const deleteCourse = (id: string) => {
    const updatedCourses = courses.filter(course => course.id !== id);
    setCourses(updatedCourses);
    localStorage.setItem('courses', JSON.stringify(updatedCourses));
    message.success('课程已删除');
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={4}>课程列表</Title>
        <Spin spinning={loading}>
          {courses.length > 0 ? (
            <Table
              columns={columns}
              dataSource={courses}
              rowKey="id"
              pagination={{
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                defaultPageSize: 10
              }}
            />
          ) : (
            <Empty description="暂无课程数据" />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default CourseList;