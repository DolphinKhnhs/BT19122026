const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Cho phép các ứng dụng bên ngoài gọi API (CORS)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Dữ liệu thông tin trung tâm
const centerInfo = {
  name: 'Trung Tâm Đào Tạo Tin Học CNPM',
  address: '01 Võ Văn Ngân, TP. Thủ Đức, TP. Hồ Chí Minh',
  phone: '028 3896 8641',
  email: 'lienhe@tinhoccnpm.edu.vn'
};

// Dữ liệu danh sách khóa học
const courses = [
  {
    id: 1,
    courseName: 'Lập trình Web với ReactJS',
    duration: 48,
    tuition: 4500000,
    description: 'Khóa học xây dựng giao diện web hiện đại với React, Hooks, Router và gọi API.',
    status: true
  },
  {
    id: 2,
    courseName: 'Backend với Node.js và Express',
    duration: 45,
    tuition: 4200000,
    description: 'Xây dựng RESTful API chuyên nghiệp bằng Node.js, Express và triển khai lên Internet.',
    status: true
  },
  {
    id: 3,
    courseName: 'Lập trình JavaScript nâng cao',
    duration: 36,
    tuition: 3200000,
    description: 'Nắm vững ES6+, bất đồng bộ (Promise, Async/Await), DOM và tư duy lập trình.',
    status: true
  },
  {
    id: 4,
    courseName: 'Cơ sở dữ liệu SQL và MongoDB',
    duration: 40,
    tuition: 3800000,
    description: 'Thiết kế, truy vấn và tối ưu hóa cơ sở dữ liệu quan hệ và NoSQL.',
    status: false
  },
  {
    id: 5,
    courseName: 'Lập trình ứng dụng di động với React Native',
    duration: 54,
    tuition: 5500000,
    description: 'Phát triển ứng dụng đa nền tảng iOS và Android sử dụng React Native.',
    status: false
  }
];

// Trang chủ giới thiệu API
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Chào mừng đến với API Trung Tâm Đào Tạo Tin Học',
    endpoints: {
      health: 'GET /health',
      center: 'GET /api/center',
      courses: 'GET /api/courses',
      openCourses: 'GET /api/courses?status=true',
      courseDetail: 'GET /api/courses/:id',
      searchCourses: 'GET /api/courses/search?name=React'
    }
  });
});

// Chức năng 1: Kiểm tra trạng thái Server
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server đang hoạt động bình thường',
    timestamp: new Date().toISOString()
  });
});

// Chức năng 2: Lấy thông tin trung tâm
app.get('/api/center', (req, res) => {
  res.status(200).json(centerInfo);
});

// Chức năng 3: Hiển thị danh sách khóa học (hỗ trợ lọc khóa học đang mở qua ?status=true)
app.get('/api/courses', (req, res) => {
  const { status } = req.query;

  if (status !== undefined) {
    if (status.toLowerCase() === 'true') {
      const openCourses = courses.filter((course) => course.status === true);
      return res.status(200).json({
        total: openCourses.length,
        data: openCourses
      });
    }
    if (status.toLowerCase() === 'false') {
      const closedCourses = courses.filter((course) => course.status === false);
      return res.status(200).json({
        total: closedCourses.length,
        data: closedCourses
      });
    }
    return res.status(400).json({
      message: 'Tham số lọc status không hợp lệ. Vui lòng dùng status=true hoặc status=false.'
    });
  }

  return res.status(200).json({
    total: courses.length,
    data: courses
  });
});

// Chức năng 5: Tìm kiếm khóa học theo tên (không phân biệt hoa thường)
// Lưu ý: Phải đặt trước route /api/courses/:id
app.get('/api/courses/search', (req, res) => {
  const { name } = req.query;

  if (!name || name.trim() === '') {
    return res.status(400).json({
      message: 'Vui lòng cung cấp tham số tên khóa học cần tìm (ví dụ: /api/courses/search?name=React).'
    });
  }

  const keyword = name.trim().toLowerCase();
  const matchedCourses = courses.filter((course) =>
    course.courseName.toLowerCase().includes(keyword)
  );

  if (matchedCourses.length === 0) {
    return res.status(404).json({
      message: `Không tìm thấy khóa học nào phù hợp với từ khóa "${name}".`,
      total: 0,
      data: []
    });
  }

  return res.status(200).json({
    total: matchedCourses.length,
    data: matchedCourses
  });
});

// Chức năng 4: Xem chi tiết khóa học theo mã khóa học
app.get('/api/courses/:id', (req, res) => {
  const courseId = Number(req.params.id);

  if (Number.isNaN(courseId)) {
    return res.status(400).json({
      message: 'Mã khóa học không hợp lệ. Mã khóa học phải là một số.'
    });
  }

  const course = courses.find((item) => item.id === courseId);

  if (!course) {
    return res.status(404).json({
      message: `Không tìm thấy khóa học với mã id = ${courseId}.`
    });
  }

  return res.status(200).json(course);
});

// Xử lý route không tồn tại
app.use((req, res) => {
  res.status(404).json({
    message: 'Đường dẫn API không tồn tại.'
  });
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
