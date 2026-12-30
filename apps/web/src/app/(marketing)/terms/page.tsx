import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { SupportContact } from "@/components/legal/SupportContact";
import { BRAND_NAME } from "@/lib/brand";
import { formatVnd } from "@/lib/format";
import { getImageQuota, PACKAGE_PRICES_VND } from "@/lib/package-tiers";
import { SECOND_INVITATION_PRICE_VND } from "@/lib/pricing";
import { SIGNATURE_RETENTION_YEARS } from "@/lib/wedding-expiry";

// The contact details come from the server's settings
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: `Quyền và trách nhiệm khi làm thiệp cưới trên ${BRAND_NAME}, các gói, thanh toán và hỗ trợ.`,
};

const SECTIONS: LegalSection[] = [
  {
    id: "tai-khoan",
    title: "Tài khoản",
    content: (
      <>
        <p>
          Bạn cần một tài khoản để lưu và xuất bản thiệp. Hãy dùng email thật, vì {BRAND_NAME} báo kết
          quả duyệt đơn qua email đó.
        </p>
        <p>
          Bạn giữ mật khẩu của mình. Nếu thấy có người khác vào tài khoản, hãy báo ngay cho {BRAND_NAME}.
        </p>
      </>
    ),
  },
  {
    id: "noi-dung",
    title: "Ảnh, nhạc và nội dung bạn đăng",
    content: (
      <>
        <p>
          Ảnh, lời mời và mọi nội dung trong thiệp là của bạn. Bạn cho phép {BRAND_NAME} lưu, đổi kích
          thước và hiển thị chúng để thiệp chạy được. {BRAND_NAME} không dùng ảnh cưới của bạn để quảng
          cáo khi bạn chưa đồng ý.
        </p>
        <p>Khi đăng nội dung, bạn chịu trách nhiệm về những điều sau:</p>
        <ul>
          <li>Bạn có quyền dùng ảnh và bài nhạc đó, kể cả ảnh do studio chụp.</li>
          <li>Người có mặt trong ảnh và khách trong danh sách mời không phản đối việc bạn dùng thông tin của họ.</li>
          <li>Số tài khoản mừng cưới trên thiệp là của bạn hoặc gia đình, và đã được kiểm tra kỹ.</li>
          <li>Thiệp không dùng để lừa đảo, giả mạo người khác hay đăng nội dung trái pháp luật.</li>
        </ul>
        <p>
          {BRAND_NAME} có thể khóa thiệp vi phạm. Thiệp bị khóa thì khách không mở được nữa.
        </p>
      </>
    ),
  },
  {
    id: "goi-thiep",
    title: "Các gói và thời gian giữ thiệp",
    content: (
      <>
        <ul>
          <li>
            <strong>Bản nháp:</strong> miễn phí, album tối đa {getImageQuota("FREE")} ảnh. Thiệp có
            dòng chữ mờ và chưa nhận trả lời của khách.
          </li>
          <li>
            <strong>Signature, {formatVnd(PACKAGE_PRICES_VND.SIGNATURE)}:</strong> giữ thiệp{" "}
            {SIGNATURE_RETENTION_YEARS} năm, tính từ ngày lễ sau cùng ghi trên thiệp lúc đơn được
            duyệt. Nếu lễ cưới đã qua, thời hạn tính từ ngày duyệt đơn.
          </li>
          <li>
            <strong>Couture, {formatVnd(PACKAGE_PRICES_VND.COUTURE)}:</strong> giữ thiệp mãi mãi,
            trong suốt thời gian {BRAND_NAME} còn hoạt động.
          </li>
        </ul>
        <p>
          Ngày hết hạn hiện ngay trên thẻ thiệp trong mục <Link href="/dashboard">Thiệp của tôi</Link>
          . Hết hạn thì khách không mở được thiệp nữa. Bạn nâng lên Couture thì thiệp mở lại và được
          giữ mãi mãi.
        </p>
        <p>
          Giá trả một lần cho mỗi thiệp. Khi nâng gói, số tiền đã trả cho thiệp đó được trừ đi. Khi
          tài khoản đã có một thiệp xuất bản, thiệp khác chọn gói Signature chỉ còn{" "}
          {formatVnd(SECOND_INVITATION_PRICE_VND)}. Xem đầy đủ ở <Link href="/pricing">Bảng giá</Link>.
        </p>
      </>
    ),
  },
  {
    id: "thanh-toan",
    title: "Thanh toán và duyệt đơn",
    content: (
      <>
        <p>
          Bạn chuyển khoản theo mã QR trên trang thanh toán, ghi đúng nội dung chuyển khoản, rồi gửi
          ảnh biên lai. {BRAND_NAME} đối chiếu với tài khoản ngân hàng trước khi duyệt, nên đơn không
          được duyệt tự động.
        </p>
        <ul>
          <li>Đơn được duyệt thì thiệp tự xuất bản và dòng chữ mờ biến mất.</li>
          <li>Đơn bị từ chối thì bạn thấy lý do trong mục Đơn hàng và có thể gửi lại đơn mới.</li>
          <li>Đơn duyệt nhầm có thể bị thu hồi. Nội dung thiệp của bạn vẫn được giữ nguyên.</li>
        </ul>
      </>
    ),
  },
  {
    id: "sai-sot",
    title: "Khi có sai sót",
    content: (
      <>
        <p>
          Sau khi xuất bản, bạn vẫn sửa được tên, giờ, địa điểm, ảnh và đổi mẫu trong gói đã mua mà
          không mất thêm tiền. Link đã gửi cho khách giữ nguyên, trừ khi bạn tự đổi đường dẫn.
        </p>
        <p>
          Nếu bạn chuyển thừa, chuyển nhầm hoặc quên ghi nội dung, hãy liên hệ kèm mã đơn và ảnh giao
          dịch. {BRAND_NAME} đối chiếu rồi ghép đúng đơn cho bạn, hoặc trả lại số tiền chuyển nhầm.
        </p>
        <p>
          Trước khi gửi hàng loạt, bạn nên tự mở thiệp một lần, xem lại ngày giờ, bản đồ và quét thử
          mã QR mừng cưới.
        </p>
      </>
    ),
  },
  {
    id: "hoat-dong",
    title: "Khi dịch vụ gián đoạn",
    content: (
      <p>
        {BRAND_NAME} cố gắng để thiệp luôn mở được, nhưng có lúc phải bảo trì hoặc gặp sự cố từ nhà cung
        cấp máy chủ, đường truyền. Bạn nên tải danh sách khách về máy trước ngày cưới để luôn có một
        bản dự phòng.
      </p>
    ),
  },
  {
    id: "thay-doi",
    title: "Khi điều khoản thay đổi",
    content: (
      <p>
        Bản mới sẽ đăng tại trang này kèm ngày cập nhật. Quyền lợi của gói bạn đã mua không bị giảm vì
        một thay đổi về sau.
      </p>
    ),
  },
  { id: "lien-he", title: "Liên hệ", content: <SupportContact /> },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Điều khoản sử dụng"
      intro={`Trang này nói rõ bạn nhận được gì, cần lưu ý gì và ${BRAND_NAME} xử lý ra sao khi có sai sót. Dùng ${BRAND_NAME} nghĩa là bạn đồng ý với các điều dưới đây.`}
      updatedAt="30/12/2026"
      sections={SECTIONS}
    />
  );
}
