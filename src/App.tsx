import React from 'react';

import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import User from './pages/system/user/User';
import Role from './pages/system/role/Role';
import Menu from './pages/system/menu/Menu';
import Course from './pages/course/Course';
import CourseList from './pages/course/CourseList';
import BannerList from './pages/banner/BannerList';
import { PermissionProvider } from './hooks/usePermission';

// 模拟测试数据
const mockPermissions = {
  permissions: ["admin"],
  roles: ['admin']
}

const App: React.FC = () => {

  return (
    <PermissionProvider permission={mockPermissions}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="system/user" element={<User />} />
          <Route path="system/role" element={<Role />} />
          <Route path="system/menu" element={<Menu />} />
          <Route path="course/add" element={<Course />} />
            <Route path="course/list" element={<CourseList />} />
          <Route path="banner/list" element={<BannerList />} />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Route>
      </Routes>
    </PermissionProvider>


  );
};

export default App;
