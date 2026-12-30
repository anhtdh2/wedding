import {
  createDefaultWeddingContent,
  type DressCode,
  type PublicWishItem,
  type WeddingContent,
} from "@happywed/themes";
import { getDemoSlug, isThemeCode, THEME_REGISTRY, type ThemeCode } from "@happywed/themes/registry";
import { fromVietnamDateTimeInput } from "./wedding-date";
import { describeEventDate } from "./wedding-events";

type GalleryImage = WeddingContent["gallery"][number];

const PORTRAIT = { aspectRatio: "portrait" } as const;
const LANDSCAPE = { aspectRatio: "landscape" } as const;
const SQUARE = { aspectRatio: "square" } as const;

/** The photos of `public/demo`. The people in them are not a real couple. */
const PHOTOS = {
  "editorial-studio": PORTRAIT,
  "studio-portrait": SQUARE,
  "studio-bouquet": PORTRAIT,
  "film-moment": LANDSCAPE,
  "quiet-luxury": PORTRAIT,
  "luxury-steps": PORTRAIT,
  "luxury-lights": LANDSCAPE,
  "newsprint-bw": LANDSCAPE,
  "bw-bouquet": PORTRAIT,
  "ao-dai-heritage": PORTRAIT,
  "heritage-portrait": SQUARE,
  "heritage-lotus": PORTRAIT,
  "golden-solstice": PORTRAIT,
  "pine-veil": SQUARE,
  "pine-forest": LANDSCAPE,
  "hanoi-bw": LANDSCAPE,
  "hanoi-bw-detail": PORTRAIT,
  "phuquoc-beach": LANDSCAPE,
  "phuquoc-portrait": PORTRAIT,
  "ivory-orchid": PORTRAIT,
  "ivory-orchid-close": PORTRAIT,
  "ivory-orchid-garden": LANDSCAPE,
  "navy-harbor": PORTRAIT,
  "navy-harbor-wide": LANDSCAPE,
  "burgundy-candle": PORTRAIT,
  "burgundy-candle-close": SQUARE,
  "ocean-cliff": PORTRAIT,
  "ocean-cliff-smile": PORTRAIT,
  "ocean-cliff-wide": LANDSCAPE,
  "garnet-velvet": PORTRAIT,
  "garnet-camellia": SQUARE,
} satisfies Record<string, Pick<GalleryImage, "aspectRatio">>;

type PhotoName = keyof typeof PHOTOS;

interface DemoWedding {
  groomName: string;
  brideName: string;
  /** `YYYY-MM-DDTHH:mm` in Vietnam. */
  brideCeremony: { at: string; venueName: string; address: string };
  groomCeremony: { at: string; venueName: string; address: string };
  tagline?: string;
  astrologyBadge?: string;
  cover: PhotoName;
  story: Array<{ dateLabel: string; title: string; story: string; photo?: PhotoName }>;
  gallery: Array<[photo: PhotoName, caption?: string]>;
  families?: WeddingContent["families"];
  dressCode: DressCode;
  musicUrl: string;
}

const DEMO_WEDDINGS: Record<ThemeCode, DemoWedding> = {
  "seoul-lookbook-01": {
    groomName: "Nhật Minh",
    brideName: "Thùy Dương",
    brideCeremony: {
      at: "2027-03-13T09:00",
      venueName: "Nhà văn hóa phường",
      address: "Quận Hải Châu, Đà Nẵng",
    },
    groomCeremony: {
      at: "2027-03-14T11:00",
      venueName: "Sảnh Nắng, nhà hàng ven sông",
      address: "Thành phố Thủ Đức, TP. Hồ Chí Minh",
    },
    tagline: "Tụi mình cưới rồi, bạn đến ăn cưới nha!",
    cover: "editorial-studio",
    story: [
      {
        dateLabel: "Tháng 9, 2021",
        title: "Ly cà phê đổi nhầm",
        story:
          "Quán đưa nhầm ly của hai đứa. Đổi lại xong thì đổi luôn số điện thoại, và uống chung quán đó tới giờ.",
        photo: "studio-portrait",
      },
      {
        dateLabel: "Tháng 12, 2026",
        title: "Hỏi cưới ở nhà",
        story: "Không nến, không hoa. Chỉ có nồi lẩu đang sôi và một câu hỏi. Dương cười rồi gật.",
        photo: "studio-bouquet",
      },
    ],
    gallery: [
      ["editorial-studio", "Buổi chụp đầu tiên"],
      ["studio-bouquet", "Bó rum trắng Dương chọn"],
      ["film-moment", "Nắng sớm trong studio"],
      ["studio-portrait"],
    ],
    dressCode: {
      title: "Mặc gì tới cưới?",
      note: "Tông kem, nâu nhạt hoặc xám. Bạn mặc thoải mái là được.",
      colors: ["#F4EFE6", "#DCCDB9", "#B49C82", "#8E8B86"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "royal-curtain-01": {
    groomName: "Đình Phúc",
    brideName: "Thanh Tâm",
    brideCeremony: {
      at: "2027-11-20T08:00",
      venueName: "Tư gia Nhà Gái",
      address: "Thành phố Bắc Ninh, tỉnh Bắc Ninh",
    },
    groomCeremony: {
      at: "2027-11-21T10:30",
      venueName: "Trung tâm tiệc cưới, sảnh Long Phụng",
      address: "Quận Long Biên, Hà Nội",
    },
    tagline: "Kính mời quý khách tới dự bữa cơm thân mật cùng gia đình chúng tôi",
    cover: "ao-dai-heritage",
    story: [
      {
        dateLabel: "Tết Quý Mão 2023",
        title: "Gặp nhau ở hội làng",
        story: "Phúc theo bạn về xem hội Lim, nghe quan họ thì ít mà nhìn cô bán trầu thì nhiều.",
        photo: "heritage-portrait",
      },
      {
        dateLabel: "Mùng 8 tháng Giêng 2027",
        title: "Lễ dạm ngõ",
        story: "Hai bên gia đình ngồi lại bên ấm trà sen, chọn ngày lành cho hai con.",
      },
    ],
    gallery: [
      ["ao-dai-heritage", "Áo dài đỏ ngày ăn hỏi"],
      ["heritage-lotus", "Bó sen của mẹ"],
      ["heritage-portrait", "Trước hiên nhà cổ"],
    ],
    families: {
      groomParents: "Ông Trần Đình Hòa\nBà Lê Thị Mai",
      brideParents: "Ông Nguyễn Văn Sơn\nBà Phạm Thu Hằng",
    },
    dressCode: {
      title: "Trang phục",
      note: "Kính mời quý khách mặc áo dài hoặc trang phục lịch sự, ưu tiên sắc đỏ, vàng và kem.",
      colors: ["#9E1B24", "#D9A441", "#F6E7C8", "#6B3A2A"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "quiet-luxury-01": {
    groomName: "Đức Anh",
    brideName: "Bảo Trân",
    brideCeremony: {
      at: "2027-05-15T16:00",
      venueName: "Biệt thự Pháp cổ",
      address: "Quận 3, TP. Hồ Chí Minh",
    },
    groomCeremony: {
      at: "2027-05-15T18:30",
      venueName: "Phòng tiệc Grand Ballroom",
      address: "Quận 1, TP. Hồ Chí Minh",
    },
    tagline: "Trân trọng kính mời tới dự dạ tiệc mừng hôn lễ",
    cover: "quiet-luxury",
    story: [
      {
        dateLabel: "Mùa đông 2020",
        title: "Điệu nhảy đầu tiên",
        story: "Anh giẫm lên váy em hai lần trong tiệc cuối năm. Lần thứ ba thì xin luôn số điện thoại.",
        photo: "luxury-lights",
      },
      {
        dateLabel: "Tháng 6, 2026",
        title: "Trên bậc thang cũ",
        story: "Đúng chỗ hai đứa từng trú mưa, anh lấy chiếc nhẫn ra. Hôm đó trời lại mưa.",
        photo: "newsprint-bw",
      },
    ],
    gallery: [
      ["newsprint-bw", "Bậc thang ngày mưa"],
      ["luxury-steps"],
      ["bw-bouquet"],
      ["luxury-lights", "Đèn lên lúc sáu giờ"],
    ],
    dressCode: {
      title: "Black tie",
      note: "Nam vest tối màu, nữ đầm dạ hội. Xin chừa màu trắng cho cô dâu.",
      colors: ["#0F0F10", "#3B3835", "#B79B6B", "#E8DCC4"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "vintage-film-01": {
    groomName: "Trung Kiên",
    brideName: "Hà My",
    brideCeremony: {
      at: "2027-04-10T09:00",
      venueName: "Nhà ngoại, vườn sau",
      address: "Phường 9, Đà Lạt",
    },
    groomCeremony: {
      at: "2027-04-11T17:00",
      venueName: "Nhà gỗ bên đồi thông",
      address: "Phường 4, Đà Lạt",
    },
    tagline: "Mời bạn vào khung hình cuối cùng của cuộn phim này",
    cover: "golden-solstice",
    story: [
      {
        dateLabel: "Hè 2019",
        title: "Cuộn phim bị cháy",
        story: "Kiên mượn máy của My, chụp hỏng cả cuộn. Đền bằng 36 ly trà sữa, mỗi tuần một ly.",
        photo: "pine-veil",
      },
      {
        dateLabel: "Tháng 10, 2026",
        title: "Tấm thứ 36",
        story: "Tấm cuối của cuộn phim mới là lúc My nói đồng ý. Hơi rung tay nên hơi nhòe.",
        photo: "golden-solstice",
      },
    ],
    gallery: [
      ["golden-solstice", "Đồi thông, 5 giờ chiều"],
      ["studio-bouquet", "Hoa của My"],
      ["pine-veil", "Gió to quá trời"],
      ["film-moment", "Thử máy mới"],
      ["pine-forest", "Sương chưa tan"],
      ["studio-portrait", "Kiên đứng nghiêm"],
    ],
    dressCode: {
      title: "Mặc màu nắng chiều",
      note: "Nâu, be, cam đất. Đà Lạt tối lạnh, bạn nhớ mang áo khoác.",
      colors: ["#E9D3AE", "#C98B4B", "#9C4418", "#5B4330", "#6E7350"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "newsprint-gazette-01": {
    groomName: "Quốc Huy",
    brideName: "Mai Chi",
    brideCeremony: {
      at: "2027-09-18T09:00",
      venueName: "Tư gia Nhà Gái",
      address: "Quận Ba Đình, Hà Nội",
    },
    groomCeremony: {
      at: "2027-09-19T11:00",
      venueName: "Khách sạn trên phố cổ",
      address: "Quận Hoàn Kiếm, Hà Nội",
    },
    tagline: "Hai gia đình trân trọng kính mời bạn tới chung vui",
    cover: "hanoi-bw",
    story: [
      {
        dateLabel: "Số ra tháng 4, 2020",
        title: "Hàng xóm bỗng thành người yêu",
        story:
          "Sống đối diện nhau bốn năm, hai nhân vật chính chỉ chào nhau trong thang máy. Tới đợt cả khu phải ở nhà, anh Huy mang sang một ổ bánh mì tự nướng cháy cạnh. Chị Chi ăn hết và nhận xét là ngon. Mối quan hệ bắt đầu từ lời nói dối dễ thương đó.",
        photo: "hanoi-bw-detail",
      },
      {
        dateLabel: "Số ra tháng 2, 2027",
        title: "Cô dâu tương lai: “Tôi đồng ý”",
        story: "Lời cầu hôn diễn ra ngay trong chiếc thang máy cũ. Tòa nhà mất điện đúng lúc đó, bảo vệ có thể làm chứng.",
      },
    ],
    gallery: [
      ["hanoi-bw", "Hai nhân vật chính trên phố cổ"],
      ["hanoi-bw-detail", "Bó tulip trắng trên đường Phan Đình Phùng"],
      ["bw-bouquet", "Bó hoa sắp được tung"],
    ],
    families: {
      groomParents: "Ông Vũ Quốc Bình\nBà Đỗ Thị Lan",
      brideParents: "Ông Hoàng Minh Đức\nBà Trịnh Thu Hà",
    },
    dressCode: {
      title: "Quy định trang phục",
      note: "Đen, trắng, be. Thêm một chi tiết đỏ là lên trang nhất.",
      colors: ["#1D1A17", "#FBF8F0", "#C9B99A", "#97301F"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "coastal-passport-01": {
    groomName: "Hoàng Phi",
    brideName: "Yến Nhi",
    brideCeremony: {
      at: "2027-07-17T16:30",
      venueName: "Bãi biển phía nam đảo",
      address: "An Thới, Phú Quốc",
    },
    groomCeremony: {
      at: "2027-07-24T17:30",
      venueName: "Nhà hàng sân vườn",
      address: "Quận 7, TP. Hồ Chí Minh",
    },
    tagline: "Hành lý chỉ cần một nụ cười và cái bụng đói",
    cover: "phuquoc-beach",
    story: [
      {
        dateLabel: "Đà Nẵng, 2022",
        title: "Trễ chuyến bay",
        story: "Hai người lạ cùng lỡ chuyến 21 giờ, ngồi ăn chung một tô mì ở sân bay tới sáng.",
        photo: "phuquoc-portrait",
      },
      {
        dateLabel: "Phú Quốc, 2026",
        title: "Chuyến đi thứ mười hai",
        story: "Đi dạo chân trần lúc hoàng hôn. Phi bảo cố tình chọn bãi vắng để cầu hôn.",
        photo: "phuquoc-beach",
      },
    ],
    gallery: [
      ["phuquoc-beach", "An Thới lúc 5 giờ chiều"],
      ["phuquoc-portrait", "Chân trần trên cát ướt"],
      ["ocean-cliff-wide", "Đường ven biển miền Trung"],
      ["film-moment", "Ảnh dán hộ chiếu, bản không được duyệt"],
    ],
    dressCode: {
      title: "Trang phục lên tàu",
      note: "Màu biển và màu cát. Lễ trên bãi biển nên bạn đừng mang giày cao gót nhé.",
      colors: ["#0F4A5C", "#7FB3BF", "#F1E3C8", "#E08E6D"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "zodiac-fire-01": {
    groomName: "Tuấn Kiệt",
    brideName: "Minh Anh",
    brideCeremony: {
      at: "2027-06-12T09:00",
      venueName: "Tư gia Nhà Gái",
      address: "Thành phố Nha Trang, Khánh Hòa",
    },
    groomCeremony: {
      at: "2027-06-13T17:00",
      venueName: "Trung tâm tiệc cưới ngoài trời",
      address: "Quận 2, TP. Hồ Chí Minh",
    },
    astrologyBadge: "Sư Tử (Lửa) × Bạch Dương (Lửa)",
    cover: "garnet-velvet",
    story: [
      {
        dateLabel: "Tháng 8, 2022",
        title: "Hai đứa nóng tính",
        story: "Lần đầu gặp đã cãi nhau vì một chỗ đậu xe. Lần thứ hai thì đi chung xe.",
        photo: "garnet-camellia",
      },
      {
        dateLabel: "Tháng 1, 2027",
        title: "Nắng đầu năm",
        story: "Sáng mùng Một, trên đồi, Kiệt hỏi. Minh Anh trả lời trước khi anh nói hết câu.",
      },
    ],
    gallery: [
      ["garnet-velvet", "Bó trà mi đỏ của Minh Anh"],
      ["garnet-camellia", "Ánh đèn ấm"],
      ["golden-solstice", "Nắng cuối ngày"],
      ["luxury-lights", "Đèn vàng, tiệc tối"],
    ],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Cam đất, vàng nắng, nâu ấm.",
      colors: ["#F4C27F", "#D97742", "#9A4A2A", "#4A2C1E"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "zodiac-water-01": {
    groomName: "Hoàng Nam",
    brideName: "Khánh Linh",
    brideCeremony: {
      at: "2027-08-14T16:00",
      venueName: "Tư gia Nhà Gái",
      address: "Thành phố Quy Nhơn, Bình Định",
    },
    groomCeremony: {
      at: "2027-08-15T18:00",
      venueName: "Nhà hàng bên biển",
      address: "Quận Sơn Trà, Đà Nẵng",
    },
    astrologyBadge: "Bọ Cạp (Nước) × Song Ngư (Nước)",
    cover: "navy-harbor",
    story: [
      {
        dateLabel: "Tháng 7, 2021",
        title: "Tin nhắn lúc nửa đêm",
        story: "Nam hỏi Linh còn thức không. Linh bảo ngủ rồi. Hai đứa nhắn tới bốn giờ sáng.",
        photo: "navy-harbor-wide",
      },
      {
        dateLabel: "Tháng 9, 2026",
        title: "Đêm trăng ở Quy Nhơn",
        story: "Trăng tròn, biển lặng, và Nam run tới mức làm rơi nhẫn xuống cát.",
      },
    ],
    gallery: [
      ["navy-harbor", "Biển lúc chạng vạng"],
      ["navy-harbor-wide", "Đèn tàu ngoài khơi"],
      ["luxury-lights", "Lúc lên đèn"],
      ["bw-bouquet"],
    ],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Xanh biển đêm, xám bạc, trắng ngà.",
      colors: ["#16263C", "#3E6C99", "#A9C8E6", "#E7EBEF"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "editorial-vogue-01": {
    groomName: "Minh Quân",
    brideName: "Ngọc Hân",
    brideCeremony: {
      at: "2027-10-16T09:00",
      venueName: "Tư gia Nhà Gái",
      address: "Quận Tây Hồ, Hà Nội",
    },
    groomCeremony: {
      at: "2027-10-17T17:30",
      venueName: "Phòng trưng bày nghệ thuật",
      address: "Quận 1, TP. Hồ Chí Minh",
    },
    cover: "studio-portrait",
    story: [
      {
        dateLabel: "Mùa thu 2021",
        title: "Buổi chụp thử",
        story: "Hân là người mẫu, Quân cầm máy. Buổi chụp hai tiếng kéo dài tới tận tối.",
        photo: "editorial-studio",
      },
      {
        dateLabel: "Mùa xuân 2027",
        title: "Đổi vai",
        story: "Lần này cả hai cùng đứng trước ống kính, và người bấm máy là em trai của Quân.",
        photo: "studio-bouquet",
      },
    ],
    gallery: [
      ["film-moment", "Bìa chưa chọn"],
      ["editorial-studio", "Toàn thân"],
      ["studio-bouquet", "Rum trắng"],
      ["studio-portrait"],
      ["bw-bouquet"],
    ],
    dressCode: {
      title: "Trang phục",
      note: "Đen, trắng, be. Dáng đơn giản.",
      colors: ["#1C1917", "#FFFFFF", "#D9CBB8"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "neo-traditional-01": {
    groomName: "Gia Bảo",
    brideName: "Thảo Vy",
    brideCeremony: {
      at: "2027-12-11T08:30",
      venueName: "Tư gia Nhà Gái",
      address: "Thành phố Huế",
    },
    groomCeremony: {
      at: "2027-12-12T11:00",
      venueName: "Nhà hàng trong vườn cổ",
      address: "Thành phố Hội An, Quảng Nam",
    },
    cover: "heritage-lotus",
    story: [
      {
        dateLabel: "Mùa mưa 2022",
        title: "Mượn chung một chiếc ô",
        story: "Trời Huế mưa ba ngày. Bảo mượn ô của Vy rồi nhất định không trả, để còn cớ gặp lại.",
        photo: "ao-dai-heritage",
      },
      {
        dateLabel: "Tháng 6, 2027",
        title: "Lễ ăn hỏi",
        story: "Mâm quả đủ chín tráp, ông nội đọc thơ, cả nhà cười.",
        photo: "heritage-lotus",
      },
    ],
    gallery: [
      ["heritage-portrait", "Áo tấc và mấn đỏ"],
      ["heritage-lotus", "Sen đầu mùa"],
      ["ao-dai-heritage", "Sân nhà cổ"],
    ],
    families: {
      groomParents: "Ông Phan Gia Khánh\nBà Võ Thị Ngọc",
      brideParents: "Ông Hồ Đắc Thành\nBà Tôn Nữ Diệu Hương",
    },
    dressCode: {
      title: "Trang phục",
      note: "Áo dài hoặc đồ lịch sự, tông đỏ gạch, vàng đồng, xanh rêu.",
      colors: ["#8B1E24", "#C59B49", "#F1E4CB", "#4F5B3A"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "letter-ivory-01": {
    groomName: "Việt Hoàng",
    brideName: "Kim Ngân",
    brideCeremony: { at: "2027-05-22T09:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Thủ Dầu Một, Bình Dương" },
    groomCeremony: { at: "2027-05-23T11:00", venueName: "Nhà hàng tiệc cưới, sảnh Ngọc Lan", address: "Quận Tân Bình, TP. Hồ Chí Minh" },
    cover: "ivory-orchid",
    story: [
      {
        dateLabel: "Tháng 3, 2021",
        title: "Lá thư gửi nhầm",
        story: "Hoàng gửi nhầm địa chỉ một bưu phẩm. Ngân mang trả tận nơi, kèm một tờ giấy ghi số điện thoại.",
        photo: "ivory-orchid-garden",
      },
      {
        dateLabel: "Tháng 10, 2026",
        title: "Lá thư thứ 100",
        story: "Trong phong bì lần này không có thư, chỉ có một chiếc nhẫn.",
        photo: "ivory-orchid-close",
      },
    ],
    gallery: [["ivory-orchid"], ["ivory-orchid-garden"], ["ivory-orchid-close"], ["studio-bouquet"]],
    families: {
      groomParents: "Ông Đặng Việt Dũng\nBà Vũ Thị Hoa",
      brideParents: "Ông Phan Văn Tài\nBà Ngô Thị Kim",
    },
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Kem, be và vàng đồng.",
      colors: ["#E9DDC6", "#C9AE84", "#B08D57", "#8A7B66"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "letter-blush-01": {
    groomName: "Quốc Việt",
    brideName: "Thảo Linh",
    brideCeremony: { at: "2027-02-27T09:30", venueName: "Tư gia Nhà Gái", address: "Quận Cái Răng, Cần Thơ" },
    groomCeremony: { at: "2027-02-28T17:30", venueName: "Nhà hàng ven sông", address: "Quận Ninh Kiều, Cần Thơ" },
    cover: "ocean-cliff-smile",
    story: [
      {
        dateLabel: "Mùa hoa 2022",
        title: "Bó hoa cuối ngày",
        story: "Việt mua bó hoa ế của Linh ba hôm liền. Hôm thứ tư thì mua luôn hai ly trà.",
        photo: "ocean-cliff-wide",
      },
      {
        dateLabel: "Tháng 8, 2026",
        title: "Tiệm hoa đóng cửa sớm",
        story: "Tối đó tiệm chỉ còn một khách, một bó mẫu đơn và một câu hỏi.",
        photo: "ocean-cliff",
      },
    ],
    gallery: [["ocean-cliff-smile"], ["ocean-cliff"], ["ocean-cliff-wide"], ["studio-bouquet"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Hồng phấn, kem, đỏ hồng.",
      colors: ["#F6D5D3", "#E7A9AE", "#B4616E", "#F4ECE6"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "letter-sage-01": {
    groomName: "Thanh Tùng",
    brideName: "Hoài An",
    brideCeremony: { at: "2027-04-03T08:30", venueName: "Tư gia Nhà Gái", address: "Thành phố Bảo Lộc, Lâm Đồng" },
    groomCeremony: { at: "2027-04-04T16:30", venueName: "Khu vườn trên đồi", address: "Phường 3, Đà Lạt" },
    cover: "pine-veil",
    story: [
      {
        dateLabel: "Mùa mưa 2020",
        title: "Trú mưa chung hiên",
        story: "Mưa hai tiếng, nói chuyện hết hai tiếng. Tạnh rồi vẫn chưa ai chịu về.",
        photo: "pine-forest",
      },
      {
        dateLabel: "Tháng 11, 2026",
        title: "Giữa rừng thông",
        story: "Tùng giả vờ buộc dây giày. An cười trước cả khi thấy nhẫn.",
        photo: "golden-solstice",
      },
    ],
    gallery: [["pine-forest"], ["pine-veil"], ["golden-solstice"], ["studio-bouquet"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Xanh xám, trắng kem, vàng nhạt.",
      colors: ["#DDE3D3", "#A9B79F", "#5E7560", "#C2A25F"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "letter-navy-01": {
    groomName: "Duy Phú",
    brideName: "Ngọc Lan",
    brideCeremony: { at: "2027-06-26T16:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Vũng Tàu" },
    groomCeremony: { at: "2027-06-27T18:00", venueName: "Khách sạn bên bờ biển", address: "Thành phố Vũng Tàu" },
    cover: "navy-harbor",
    story: [
      {
        dateLabel: "Tháng 7, 2020",
        title: "Chuyến tàu đêm",
        story: "Cùng toa, khác giường. Tới ga cuối thì đã biết hết chuyện của nhau.",
        photo: "navy-harbor-wide",
      },
      {
        dateLabel: "Tháng 12, 2026",
        title: "Tối cuối năm",
        story: "Pháo hoa nổ đúng lúc Lan gật đầu, nên Phú phải hỏi lại lần nữa.",
        photo: "luxury-lights",
      },
    ],
    gallery: [["navy-harbor"], ["navy-harbor-wide"], ["luxury-steps"], ["bw-bouquet"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Xanh đêm, xám bạc, trắng.",
      colors: ["#2C4463", "#8FA3BC", "#E8EDF2", "#C2A25F"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "letter-burgundy-01": {
    groomName: "Đức Nam",
    brideName: "Hải Yến",
    brideCeremony: { at: "2027-12-25T09:00", venueName: "Tư gia Nhà Gái", address: "Huyện Hoài Đức, Hà Nội" },
    groomCeremony: { at: "2027-12-26T10:30", venueName: "Trung tâm tiệc cưới, sảnh Hồng Ngọc", address: "Quận Cầu Giấy, Hà Nội" },
    cover: "burgundy-candle",
    story: [
      {
        dateLabel: "Mùa đông 2021",
        title: "Ly vang làm đổ",
        story: "Nam làm đổ ly vang lên váy Yến. Tiền giặt trả góp bằng bữa tối, tới giờ chưa xong.",
        photo: "burgundy-candle-close",
      },
      {
        dateLabel: "Tháng 9, 2027",
        title: "Ăn hỏi ngày mưa",
        story: "Bảy tráp lễ, một cơn mưa rào, và bà ngoại bảo mưa là lộc.",
        photo: "garnet-camellia",
      },
    ],
    gallery: [["burgundy-candle"], ["burgundy-candle-close"], ["garnet-camellia"], ["luxury-lights"]],
    families: {
      groomParents: "Ông Trần Đức Thịnh\nBà Nguyễn Thị Loan",
      brideParents: "Ông Lê Văn Hải\nBà Bùi Thị Vân",
    },
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Đỏ rượu, hồng đất, kem.",
      colors: ["#7A1626", "#C77D7E", "#F1E1D2", "#C79A4B"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "letter-cocoa-01": {
    groomName: "Minh Khang",
    brideName: "Diệu Hiền",
    brideCeremony: { at: "2027-11-06T09:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Buôn Ma Thuột, Đắk Lắk" },
    groomCeremony: { at: "2027-11-07T11:00", venueName: "Nhà hàng giữa rẫy cà phê", address: "Thành phố Buôn Ma Thuột, Đắk Lắk" },
    cover: "phuquoc-portrait",
    story: [
      {
        dateLabel: "Mùa thu 2021",
        title: "Ly ca cao nóng",
        story: "Hiền pha hơi ngọt. Khang uống hết rồi khen đắng vừa.",
        photo: "phuquoc-beach",
      },
      {
        dateLabel: "Tháng 1, 2027",
        title: "Mùa hoa cà phê",
        story: "Cả đồi trắng xóa. Khang chọn đúng hôm đó để hỏi.",
        photo: "pine-forest",
      },
    ],
    gallery: [["phuquoc-portrait"], ["phuquoc-beach"], ["golden-solstice"], ["pine-veil"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Nâu, be, kem sữa.",
      colors: ["#5B4034", "#A47E62", "#E2CDB6", "#F6EDE2"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "veil-ocean-01": {
    groomName: "Thành Công",
    brideName: "Quỳnh Như",
    brideCeremony: { at: "2027-07-03T09:00", venueName: "Tư gia Nhà Gái", address: "Quận Hải Châu, Đà Nẵng" },
    groomCeremony: { at: "2027-07-04T17:30", venueName: "Nhà hàng nhìn ra biển", address: "Quận Sơn Trà, Đà Nẵng" },
    cover: "ocean-cliff",
    story: [
      {
        dateLabel: "Hè 2021",
        title: "Lớp học bơi",
        story: "Như dạy, Công học. Học mãi không biết bơi để khỏi phải tốt nghiệp.",
        photo: "ocean-cliff-wide",
      },
      {
        dateLabel: "Tháng 5, 2026",
        title: "Bình minh Mỹ Khê",
        story: "Năm giờ sáng, hai đứa, một chiếc nhẫn và rất nhiều cát.",
        photo: "ocean-cliff-smile",
      },
    ],
    gallery: [["ocean-cliff"], ["ocean-cliff-wide"], ["ocean-cliff-smile"], ["phuquoc-beach"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Xanh biển, xanh nhạt, trắng.",
      colors: ["#1F3A6B", "#7E9CCB", "#E6EDF7", "#F7F3EA"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "veil-forest-01": {
    groomName: "Ngọc Sơn",
    brideName: "Kim Chi",
    brideCeremony: { at: "2027-03-20T09:00", venueName: "Tư gia Nhà Gái", address: "Huyện Lạc Dương, Lâm Đồng" },
    groomCeremony: { at: "2027-03-21T15:30", venueName: "Vườn thông trên đồi", address: "Phường 7, Đà Lạt" },
    cover: "golden-solstice",
    story: [
      {
        dateLabel: "Tháng 9, 2020",
        title: "Lạc đường",
        story: "Sơn chỉ đường cho Chi, chỉ sai. Hai đứa đi lạc tới chiều mới ra.",
        photo: "pine-forest",
      },
      {
        dateLabel: "Tháng 12, 2026",
        title: "Đúng cây thông đó",
        story: "Sáu năm sau quay lại, lần này Sơn nhớ đường và nhớ mang nhẫn.",
        photo: "pine-veil",
      },
    ],
    gallery: [["golden-solstice"], ["pine-forest"], ["pine-veil"], ["studio-bouquet"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Xanh rêu, xanh lá non, kem.",
      colors: ["#24442F", "#8CA383", "#E7EBDD", "#C9A66B"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "veil-mocha-01": {
    groomName: "Duy An",
    brideName: "Thúy Nga",
    brideCeremony: { at: "2027-01-23T09:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Nam Định" },
    groomCeremony: { at: "2027-01-24T11:00", venueName: "Nhà hàng tiệc cưới", address: "Thành phố Nam Định" },
    cover: "luxury-steps",
    story: [
      {
        dateLabel: "Mùa đông 2019",
        title: "Chung một chiếc khăn",
        story: "Trời rét mười độ, An có khăn, Nga có tay lạnh.",
        photo: "luxury-lights",
      },
      {
        dateLabel: "Tháng 2, 2026",
        title: "Ảnh chụp lấy liền",
        story: "Tấm ảnh hiện lên từ từ, tới lúc rõ thì Nga thấy An đang quỳ.",
        photo: "golden-solstice",
      },
    ],
    gallery: [["luxury-steps"], ["luxury-lights"], ["golden-solstice"], ["quiet-luxury"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Nâu, be, trắng ngà.",
      colors: ["#4A3325", "#A5866C", "#E6D7C5", "#F7F1E8"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "veil-garnet-01": {
    groomName: "Quang Vinh",
    brideName: "Khánh Phượng",
    brideCeremony: { at: "2027-02-13T08:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Tuy Hòa, Phú Yên" },
    groomCeremony: { at: "2027-02-14T10:30", venueName: "Trung tâm tiệc cưới", address: "Thành phố Quy Nhơn, Bình Định" },
    cover: "garnet-velvet",
    story: [
      {
        dateLabel: "Tết 2021",
        title: "Mùng Hai đi lạc nhà",
        story: "Vinh chúc Tết nhầm nhà. Ba Phượng mời ở lại ăn cơm luôn.",
        photo: "garnet-camellia",
      },
      {
        dateLabel: "Tháng 8, 2026",
        title: "Áo dài mẹ may",
        story: "Mẹ may sẵn hai chiếc áo đỏ, rồi hỏi hai đứa định bao giờ mặc.",
        photo: "burgundy-candle-close",
      },
    ],
    gallery: [["garnet-velvet"], ["garnet-camellia"], ["burgundy-candle-close"]],
    families: {
      groomParents: "Ông Lưu Bá Dương\nBà Lê Thị Hòa",
      brideParents: "Ông Võ Văn Thượng\nBà Vũ Thị Bảy",
    },
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Đỏ lựu, hồng đất, kem.",
      colors: ["#6E1722", "#C46A62", "#F0DDCF", "#C9A25C"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "antique-mirror-01": {
    groomName: "Anh Đức",
    brideName: "Kiều Trang",
    brideCeremony: { at: "2027-10-09T09:00", venueName: "Nhà cổ của ông ngoại", address: "Quận Ba Đình, Hà Nội" },
    groomCeremony: { at: "2027-10-10T17:00", venueName: "Biệt thự kiểu Pháp", address: "Quận Hoàn Kiếm, Hà Nội" },
    cover: "ivory-orchid-close",
    story: [
      {
        dateLabel: "Mùa thu 2020",
        title: "Tiệm đồ cũ",
        story: "Hai người cùng nhìn vào một tấm gương cũ, và thấy nhau trong đó.",
        photo: "ivory-orchid-garden",
      },
      {
        dateLabel: "Tháng 4, 2027",
        title: "Tấm gương của bà",
        story: "Bà cho hai đứa tấm gương hồi môn, dặn mỗi sáng soi chung.",
        photo: "ivory-orchid",
      },
    ],
    gallery: [["ivory-orchid-close"], ["ivory-orchid"], ["ivory-orchid-garden"], ["hanoi-bw"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Kem, nâu đồng, xám khói.",
      colors: ["#E9DFCD", "#B59B72", "#6B543C", "#8D8F86"],
    },
    musicUrl: "/music/gymnopedie-no-1.mp3",
  },
  "golden-joy-01": {
    groomName: "Duy Tú",
    brideName: "Lan Anh",
    brideCeremony: { at: "2027-01-30T08:00", venueName: "Tư gia Nhà Gái", address: "Thành phố Hải Dương" },
    groomCeremony: { at: "2027-01-31T10:00", venueName: "Trung tâm tiệc cưới, sảnh Phượng Hoàng", address: "Quận Nam Từ Liêm, Hà Nội" },
    cover: "heritage-portrait",
    story: [
      {
        dateLabel: "Hội xuân 2022",
        title: "Xin chữ ông đồ",
        story: "Tú xin chữ Duyên, Lan Anh xin chữ An. Ông đồ cười, viết luôn chữ Hỷ.",
        photo: "heritage-lotus",
      },
      {
        dateLabel: "Tháng 11, 2026",
        title: "Ngày lành",
        story: "Hai bên cụ xem lịch, chọn đúng ngày hai đứa quen nhau.",
        photo: "ao-dai-heritage",
      },
    ],
    gallery: [["heritage-portrait"], ["ao-dai-heritage"], ["heritage-lotus"]],
    families: {
      groomParents: "Ông Phạm Duy Hưng\nBà Lê Thị Thoa",
      brideParents: "Ông Nguyễn Văn Khải\nBà Đinh Thị Hạnh",
    },
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Đỏ, vàng, kem, hồng nhạt.",
      colors: ["#8F1D22", "#D9B45F", "#FBF0D8", "#EFC9C4"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
  "storybook-sakura-01": {
    groomName: "Văn Hiếu",
    brideName: "Mạc Hương",
    brideCeremony: { at: "2027-03-06T15:00", venueName: "Tư gia Nhà Gái", address: "Huyện Sóc Sơn, Hà Nội" },
    groomCeremony: { at: "2027-03-07T10:30", venueName: "Nhà văn hóa thôn", address: "Huyện Mê Linh, Hà Nội" },
    cover: "film-moment",
    story: [
      {
        dateLabel: "Mùa đào 2022",
        title: "Cành đào cuối chợ",
        story: "Cùng giành một cành đào ngày 29 Tết. Cuối cùng cắm chung một nhà.",
      },
      {
        dateLabel: "Mùa đào 2026",
        title: "Bốn mùa sau",
        story: "Hiếu trồng một cây đào trước cửa nhà Hương, rồi mới dám ngỏ lời.",
      },
    ],
    gallery: [["film-moment"], ["studio-bouquet"], ["studio-portrait"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Hồng đào, đỏ, trắng.",
      colors: ["#8E1F2B", "#F2A9B5", "#FFF1EA", "#7F9A78"],
    },
    musicUrl: "/music/canon-in-d.mp3",
  },
  "storybook-maple-01": {
    groomName: "Xuân Tình",
    brideName: "Nguyễn Quyên",
    brideCeremony: { at: "2027-10-23T14:30", venueName: "Tư gia Nhà Gái", address: "Huyện Hoài Đức, Hà Nội" },
    groomCeremony: { at: "2027-10-24T16:30", venueName: "Sân vườn nhà chú rể", address: "Quận Hà Đông, Hà Nội" },
    cover: "golden-solstice",
    story: [
      {
        dateLabel: "Thu 2020",
        title: "Chiếc lá kẹp sách",
        story: "Quyên để quên cuốn sách. Tình trả lại, kẹp thêm một chiếc lá phong.",
      },
      {
        dateLabel: "Thu 2026",
        title: "Trang cuối",
        story: "Vẫn cuốn sách đó, trang cuối có thêm một dòng chữ và một chiếc nhẫn.",
      },
    ],
    gallery: [["golden-solstice"], ["pine-forest"], ["pine-veil"]],
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Cam đất, vàng, nâu.",
      colors: ["#8A3518", "#DD6B2C", "#F6C46A", "#F6EBD6"],
    },
    musicUrl: "/music/prelude-in-c.mp3",
  },
  "storybook-lotus-01": {
    groomName: "Văn Hùng",
    brideName: "Lan Hương",
    brideCeremony: { at: "2027-06-05T08:00", venueName: "Tư gia Nhà Gái", address: "Quận Tây Hồ, Hà Nội" },
    groomCeremony: { at: "2027-06-06T10:30", venueName: "Đình làng", address: "Huyện Gia Lâm, Hà Nội" },
    cover: "heritage-lotus",
    story: [
      {
        dateLabel: "Mùa sen 2021",
        title: "Chèo thuyền hái sen",
        story: "Hùng chèo, Hương hái. Thuyền quay vòng vòng nên hái được nhiều hơn dự tính.",
      },
      {
        dateLabel: "Mùa sen 2026",
        title: "Trà ướp sen",
        story: "Ba Hương uống hết ấm trà Hùng ướp, gật gù, thế là xong lễ dạm ngõ.",
      },
    ],
    gallery: [["heritage-lotus"], ["ao-dai-heritage"], ["heritage-portrait"]],
    families: {
      groomParents: "Ông Nguyễn Văn Hòa\nBà Trần Thị Sen",
      brideParents: "Ông Đỗ Văn Lâm\nBà Hoàng Thị Cúc",
    },
    dressCode: {
      title: "Trang phục gợi ý",
      note: "Đỏ sen, hồng cánh sen, xanh lá.",
      colors: ["#9E1F28", "#F2A9B5", "#6F9468", "#F6EEDF"],
    },
    musicUrl: "/music/minuet-in-g.mp3",
  },
};

export const DEMO_WISHES: PublicWishItem[] = [
  {
    id: "demo-wish-1",
    guestName: "Anh Tuấn và gia đình",
    message: "Chúc hai em trăm năm hạnh phúc. Hôm đó cả nhà anh có mặt đủ!",
    createdAt: "2026-12-30T00:00:00.000Z",
  },
  {
    id: "demo-wish-2",
    guestName: "Cô Hạnh",
    message: "Mừng hai cháu nên duyên. Cô chúc hai cháu luôn thương và nhường nhịn nhau.",
    createdAt: "2026-12-29T00:00:00.000Z",
  },
];

function photoUrl(name: PhotoName): string {
  return `/demo/${name}.webp`;
}

/** The sample invitation of a theme, as if a couple had filled everything in. */
export function createDemoContent(themeCode: ThemeCode): WeddingContent {
  const demo = DEMO_WEDDINGS[themeCode];
  const { groomName, brideName } = demo;
  const base = createDefaultWeddingContent({
    groomName,
    brideName,
    astrologyBadge: demo.astrologyBadge,
    ...THEME_REGISTRY[themeCode].defaultConfig,
  });
  const weddingDate = fromVietnamDateTimeInput(demo.groomCeremony.at)!;
  const accounts = [
    { side: "GROOM", label: "Mừng cưới Nhà Trai", accountName: "CHU RE MAU" },
    { side: "BRIDE", label: "Mừng cưới Nhà Gái", accountName: "CO DAU MAU" },
  ] as const;

  return {
    ...base,
    musicUrl: demo.musicUrl,
    heroData: {
      ...base.heroData,
      tagline: demo.tagline ?? base.heroData.tagline,
      weddingDateIso: weddingDate.iso,
      weddingDateLabel: weddingDate.label,
      coverImageUrl: photoUrl(demo.cover),
    },
    events: [
      { side: "BRIDE" as const, title: "Lễ Vu Quy", ...demo.brideCeremony },
      { side: "GROOM" as const, title: "Lễ Thành Hôn", ...demo.groomCeremony },
    ].map(({ at, ...event }) => ({
      ...event,
      ...describeEventDate(at)!,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`,
    })),
    loveStory: demo.story.map(({ photo, ...chapter }, index) => ({
      ...chapter,
      id: `demo-story-${index + 1}`,
      imageUrl: photo && photoUrl(photo),
    })),
    gallery: demo.gallery.map(([photo, caption], index) => ({
      id: `demo-photo-${index + 1}`,
      url: photoUrl(photo),
      caption,
      ...PHOTOS[photo],
    })),
    families: demo.families,
    dressCode: demo.dressCode,
    vietQrData: accounts.map((account) => ({
      ...account,
      bankName: "Ngân hàng mẫu",
      accountNumber: "0000000000",
    })),
  };
}

const THEME_CODES_BY_SLUG = new Map(
  Object.keys(THEME_REGISTRY)
    .filter(isThemeCode)
    .map((code) => [getDemoSlug(code), code]),
);

export function getDemoWedding(slug: string) {
  const themeCode = THEME_CODES_BY_SLUG.get(slug);
  if (!themeCode) return null;
  const { groomName, brideName } = DEMO_WEDDINGS[themeCode];
  return {
    themeCode,
    groomName,
    brideName,
    content: createDemoContent(themeCode),
    wishes: DEMO_WISHES,
  };
}
