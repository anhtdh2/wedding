import { getSupportContact } from "@/lib/support";

/** Ways to reach HappyWed, from the server's settings. */
export function SupportContact() {
  const { email, phone } = getSupportContact();
  if (!email && !phone) return <p>Thông tin liên hệ đang được cập nhật.</p>;
  return (
    <ul>
      {phone && (
        <li>
          Điện thoại hoặc Zalo: <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>
        </li>
      )}
      {email && (
        <li>
          Email: <a href={`mailto:${email}`}>{email}</a>
        </li>
      )}
    </ul>
  );
}
