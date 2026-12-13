import type { ArticleText } from '../instruction-content';
export default {
  goals: ['So sánh ba kiểu sidebar, đổi ngôn ngữ Core UI và định dạng số.', 'Thử mở nhiều trang cùng lúc bằng chế độ tab.'],
  prerequisites: 'Lưu công việc đang thực hiện trước khi tải lại trang.',
  caption: 'Portal lưu tùy chọn trong trình duyệt và áp dụng khi tải lại trang.',
  steps: [
    {
      title: 'Chọn bố cục điều hướng',
      text: 'V1 nhóm biểu tượng, V2 điều hướng hai tầng, V3 cho phép thu gọn menu. Thử với số lượng menu thực tế.',
      file: 'src/app/configurations/portal-config.ts',
      code: 'sidebarVersion: 1 | 2 | 3\nuseTabRouter: boolean',
      result: 'Sau Lưu & Tải lại, sidebar phản ánh lựa chọn mới.',
    },
    {
      title: 'Lưu và kiểm tra cấu hình',
      text: 'Portal truyền định dạng số và ngôn ngữ qua SD_CORE_CONFIGURATION. Các bài hướng dẫn vẫn hiển thị bằng tiếng Việt.',
      file: 'src/app/reference-providers.ts',
      code: '{ provide: SD_CORE_CONFIGURATION,\n  useValue: { format: { number: portalConfig.numberFormat }, language: portalConfig.language }\n}',
      result: 'Khi mở lại trang, bạn sẽ thấy cấu hình đã lưu.',
    },
  ],
  exercise: 'Chọn bố cục và xem trước thay đổi. Lưu & Tải lại để áp dụng trên trình duyệt này.',
  expected: 'Form giữ lựa chọn qua reload; host hiển thị sidebar đúng version. Cấu hình không đồng bộ sang thiết bị khác.',
  exampleCode: 'const config = loadPortalConfig();\nsavePortalConfig({ ...config, sidebarVersion: 2 });\n// Host áp dụng sau reload.',
  pitfalls: [
    'Tùy chọn chỉ lưu trên trình duyệt hiện tại.',
    'Bỏ thay đổi sẽ trở về bản đã lưu. Khôi phục mặc định sẽ xóa các tùy chọn đã lưu sau khi bạn xác nhận.',
  ],
  checklist: ['Kiểm tra đủ 3 phiên bản sidebar.', 'Thử định dạng số và ngôn ngữ Core UI.', 'Mở lại trang để kiểm tra lựa chọn đã lưu.'],
  sources: [
    {
      title: 'Core UI — cấu hình host',
      url: 'https://onemount.atlassian.net/wiki/spaces/om/pages/3756754126',
    },
  ],
  related: ['theme', 'overview'],
  screenshot: {
    src: 'assets/instructions/portal-config/example.png',
    alt: 'Ảnh form cấu hình Portal thật: sidebar, định dạng số, ngôn ngữ và tab-router.',
  },
} satisfies ArticleText;
