/** The words between the couple's own words: titles and invitations, in six ways of speaking. */
export interface InvitationCopy {
  letter: string;
  story: string;
  events: string;
  gallery: string;
  rsvp: string;
  rsvpNote: string;
  guestbook: string;
  gift: string;
}

export const TONES = {
  /** Two families writing to relatives. */
  formal: {
    letter: "Hai gia đình chúng tôi trân trọng báo tin lễ thành hôn của hai con",
    story: "Nên duyên",
    events: "Giờ lành, ngày tốt",
    gallery: "Ảnh cưới",
    rsvp: "Kính mời quý khách",
    rsvpNote: "Xin quý khách báo trước để hai gia đình tiếp đón chu đáo.",
    guestbook: "Lời chúc phúc",
    gift: "Mừng cưới",
  },
  warm: {
    letter: "Ngày hai đứa về chung một nhà, tụi mình mong có bạn ở đó",
    story: "Đường về một nhà",
    events: "Hẹn bạn ở đây",
    gallery: "Ảnh tụi mình",
    rsvp: "Bạn tới với tụi mình nhé?",
    rsvpNote: "Báo trước một tiếng để bàn tiệc hôm đó đủ chỗ cho người thương.",
    guestbook: "Nhắn tụi mình đôi lời",
    gift: "Gửi quà từ xa",
  },
  playful: {
    letter: "Cuối cùng cũng tới ngày này. Mời bạn đi ăn cưới của",
    story: "Quen nhau sao ta?",
    events: "Ở đâu, mấy giờ?",
    gallery: "Album hai đứa",
    rsvp: "Đi cưới nha?",
    rsvpNote: "Bấm một cái là xong, để tụi mình dành phần ngon cho bạn.",
    guestbook: "Chúc gì đi bạn ơi",
    gift: "Mừng cưới nè",
  },
  poetic: {
    letter: "Có một ngày rất đẹp, tụi mình muốn bạn ở đó cùng",
    story: "Những mùa đã qua",
    events: "Nơi mình gặp nhau",
    gallery: "Giữ lại chút nắng",
    rsvp: "Bạn giữ ngày này nhé",
    rsvpNote: "Nhắn cho tụi mình một tiếng, để hôm đó còn đợi bạn ở cửa.",
    guestbook: "Để lại đôi dòng",
    gift: "Gửi chút yêu thương",
  },
  magazine: {
    letter: "Hai nhân vật chính của số này xin mời bạn tới dự lễ cưới",
    story: "Chuyện hai người",
    events: "Lịch ngày cưới",
    gallery: "Bộ ảnh",
    rsvp: "Bạn có mặt chứ?",
    rsvpNote: "Trả lời giúp tụi mình để kịp in tên bạn lên thẻ bàn.",
    guestbook: "Thư gửi hai bạn",
    gift: "Quà mừng",
  },
  gala: {
    letter: "Trân trọng kính mời bạn tới dự tiệc mừng hôn lễ của",
    story: "Trước ngày cưới",
    events: "Thời gian và địa điểm",
    gallery: "Dưới ánh đèn",
    rsvp: "Chỗ ngồi dành cho bạn",
    rsvpNote: "Xin xác nhận giúp để gia đình xếp bàn chu đáo.",
    guestbook: "Lời chúc",
    gift: "Quà mừng",
  },
} as const satisfies Record<string, InvitationCopy>;

export type ToneName = keyof typeof TONES;
