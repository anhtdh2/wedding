import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { SupportContact } from "@/components/legal/SupportContact";
import { BRAND_NAME } from "@/lib/brand";

// The contact details come from the server's settings
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: `${BRAND_NAME} lưu những thông tin gì, ai xem được và cách yêu cầu xóa dữ liệu.`,
};

const SECTIONS: LegalSection[] = [
  {
    id: "thong-tin",
    title: `${BRAND_NAME} lưu những gì`,
    content: (
      <ul>
        <li>
          <strong>Tài khoản:</strong> tên, email, số điện thoại nếu bạn nhập. Mật khẩu được mã hóa một
          chiều, {BRAND_NAME} không đọc được.
        </li>
        <li>
          <strong>Thiệp:</strong> tên, ngày sinh nếu bạn nhập để xem cung mệnh, ngày giờ và địa điểm
          cưới, ảnh, nhạc, số tài khoản mừng cưới.
        </li>
        <li>
          <strong>Khách mời:</strong> tên, số điện thoại, nhóm khách, lần đầu mở thiệp, câu trả lời
          đi hay không, ghi chú món ăn và lời chúc.
        </li>
        <li>
          <strong>Đơn hàng:</strong> gói, số tiền, mã đơn và ảnh biên lai.
        </li>
      </ul>
    ),
  },
  {
    id: "khach-moi",
    title: "Danh sách khách và số điện thoại",
    content: (
      <>
        <p>
          Danh sách khách chỉ hiện với chủ thiệp sau khi đăng nhập, và với quản trị viên {BRAND_NAME} khi
          cần hỗ trợ. {BRAND_NAME} không bán, không gọi điện hay nhắn tin quảng cáo tới khách của bạn.
        </p>
        <p>
          Link cá nhân có mã ngẫu nhiên và chỉ hiện tên của đúng khách đó. Trang thiệp không hiện số
          điện thoại hay danh sách khách. Lời chúc trong sổ lưu bút thì mọi người xem thiệp đều đọc
          được.
        </p>
      </>
    ),
  },
  {
    id: "thiep-cong-khai",
    title: "Thiệp là trang công khai",
    content: (
      <p>
        Ai có link đều mở được thiệp và thấy những gì bạn đưa lên, gồm cả địa chỉ và số tài khoản mừng
        cưới. Thiệp đã xuất bản cũng có thể xuất hiện trên công cụ tìm kiếm. Điều gì bạn không muốn
        người lạ biết thì đừng ghi lên thiệp.
      </p>
    ),
  },
  {
    id: "anh",
    title: "Ảnh cưới và ảnh biên lai",
    content: (
      <>
        <p>
          Ảnh cưới được thu gọn khi tải lên. Thông tin đi kèm trong file, như vị trí chụp và loại máy
          ảnh, bị bỏ đi trong bước này.
        </p>
        <p>
          Ảnh biên lai chuyển khoản được lưu ở kho riêng, không có link công khai. Chỉ chủ đơn và quản
          trị viên {BRAND_NAME} xem được sau khi đăng nhập.
        </p>
      </>
    ),
  },
  {
    id: "ben-thu-ba",
    title: `Các dịch vụ ${BRAND_NAME} dùng`,
    content: (
      <>
        <p>{BRAND_NAME} chỉ gửi phần thông tin mà mỗi dịch vụ cần để làm việc của nó:</p>
        <ul>
          <li>Nhà cung cấp máy chủ và Cloudflare: chạy trang web, lưu dữ liệu và ảnh.</li>
          <li>VietQR: tạo ảnh mã QR từ ngân hàng, số tài khoản và tên chủ tài khoản bạn nhập.</li>
          <li>Resend: gửi email báo kết quả đơn hàng tới bạn.</li>
          <li>Telegram: báo cho quản trị viên khi có đơn mới, gồm tên cặp đôi, email, gói và mã đơn.</li>
          <li>Google: chỉ khi bạn chọn đăng nhập bằng Google.</li>
          <li>
            YouTube: phát bài hát của thiệp từ video gốc. Khi khách mở thiệp có bài hát này, trình duyệt của
            khách kết nối tới YouTube.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookie",
    title: "Cookie và địa chỉ mạng",
    content: (
      <p>
        {BRAND_NAME} dùng cookie để giữ bạn đăng nhập, không dùng cookie quảng cáo. Địa chỉ mạng của người
        xem được giữ tạm, lâu nhất 30 phút, để đếm lượt xem và chặn việc gửi lời chúc hàng loạt.
      </p>
    ),
  },
  {
    id: "luu-bao-lau",
    title: "Giữ dữ liệu bao lâu",
    content: (
      <p>
        Khi thiệp hết hạn, khách không mở được nữa nhưng dữ liệu chưa bị xóa, để bạn có thể nâng gói và
        mở lại. Bạn muốn xóa hẳn thì gửi yêu cầu như bên dưới. Dữ liệu đã xóa vẫn có thể còn trong bản
        sao lưu cho tới khi bản sao lưu đó hết hạn.
      </p>
    ),
  },
  {
    id: "quyen",
    title: "Quyền của bạn",
    content: (
      <>
        <p>
          Bạn sửa được nội dung thiệp, sửa hoặc xóa từng khách mời và tải danh sách khách về máy bất cứ
          lúc nào.
        </p>
        <p>
          Bạn có quyền yêu cầu {BRAND_NAME} cho xem, sửa hoặc xóa dữ liệu của mình, kể cả cả thiệp và tài
          khoản. Khách mời cũng có thể yêu cầu xóa thông tin của họ. Hãy gửi từ email đã đăng ký để{" "}
          {BRAND_NAME} xác nhận đúng người.
        </p>
      </>
    ),
  },
  { id: "lien-he", title: "Liên hệ", content: <SupportContact /> },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Chính sách bảo mật"
      intro={`Thiệp cưới có tên, số điện thoại và địa chỉ của nhiều người. Trang này nói rõ ${BRAND_NAME} giữ những gì, ai xem được và cách yêu cầu xóa.`}
      updatedAt="30/12/2026"
      sections={SECTIONS}
    />
  );
}
