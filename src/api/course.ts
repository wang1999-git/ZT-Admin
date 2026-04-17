import { request } from '@/utils/request';

// ---- 数据模型 ----

export interface Course {
  id: number;
  title: string;
  description: string;
  price: number;
  instructorId: number;
  instructorName: string;
  totalDuration: number;
  coverImage: string;
}

export interface CourseSection {
  id: number;
  courseId: number;
  chapterId: number;
  title: string;
  sortOrder: number;
  isFree: boolean;
  videoCover: string;
  videoUrl: string;
}

export interface CourseChapter {
  id: number;
  courseId: number;
  title: string;
  sortOrder: number;
  sections: CourseSection[];
}

// ---- 请求 Payload ----

export interface CourseBasicInfoPayload {
  title: string;
  description: string;
  price: number;
  instructorName: string;
  totalDuration: number;
  coverImage: string;
}

export interface CourseSectionPayload {
  title: string;
  sortOrder: number;
  isFree: boolean;
  videoCover: string;
  videoUrl: string;
}

export interface CourseChapterPayload {
  title: string;
  sortOrder: number;
  sections: CourseSectionPayload[];
}

// ---- API 函数 ----

export const addCourseBasicInfo = (data: CourseBasicInfoPayload) =>
  request.post<Course>('/api/courses/basic-info', data);

export const uploadFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  return request.post<string>('/api/courses/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const addCourseOutline = (courseId: number, chapters: CourseChapterPayload[]) =>
  request.post<CourseChapter[]>(`/api/courses/${courseId}/outline`, chapters);

export const getCourseList = () =>
  request.get<Course[]>('/api/courses');

export const getCourseById = (id: number) =>
  request.get<Course>(`/api/courses/${id}`);

export const getCourseChapters = (courseId: number) =>
  request.get<CourseChapter[]>(`/api/courses/${courseId}/chapters`);

export const getChapterSections = (chapterId: number) =>
  request.get<CourseSection[]>(`/api/courses/chapters/${chapterId}/sections`);
