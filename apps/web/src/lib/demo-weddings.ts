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
    cover: "film-moment",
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
    cover: "newsprint-bw",
    story: [
      {
        dateLabel: "Số ra tháng 4, 2020",
        title: "Hàng xóm bỗng thành người yêu",
        story:
          "Sống đối diện nhau bốn năm, hai nhân vật chính chỉ chào nhau trong thang máy. Tới đợt cả khu phải ở nhà, anh Huy mang sang một ổ bánh mì tự nướng cháy cạnh. Chị Chi ăn hết và nhận xét là ngon. Mối quan hệ bắt đầu từ lời nói dối dễ thương đó.",
        photo: "editorial-studio",
      },
      {
        dateLabel: "Số ra tháng 2, 2027",
        title: "Cô dâu tương lai: “Tôi đồng ý”",
        story: "Lời cầu hôn diễn ra ngay trong chiếc thang máy cũ. Tòa nhà mất điện đúng lúc đó, bảo vệ có thể làm chứng.",
      },
    ],
    gallery: [
      ["newsprint-bw", "Hai nhân vật chính trên phố"],
      ["editorial-studio", "Chuẩn bị họp báo"],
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
    cover: "golden-solstice",
    story: [
      {
        dateLabel: "Đà Nẵng, 2022",
        title: "Trễ chuyến bay",
        story: "Hai người lạ cùng lỡ chuyến 21 giờ, ngồi ăn chung một tô mì ở sân bay tới sáng.",
        photo: "film-moment",
      },
      {
        dateLabel: "Đà Lạt, 2025",
        title: "Chuyến đi thứ mười hai",
        story: "Lạc trong rừng thông hai tiếng. Phi bảo cố tình, để có chỗ vắng mà cầu hôn.",
        photo: "pine-forest",
      },
    ],
    gallery: [
      ["pine-forest", "Đà Lạt, tháng 11"],
      ["pine-veil", "Trước giờ lên đường"],
      ["golden-solstice", "Điểm dừng số 12"],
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
    cover: "golden-solstice",
    story: [
      {
        dateLabel: "Tháng 8, 2022",
        title: "Hai đứa nóng tính",
        story: "Lần đầu gặp đã cãi nhau vì một chỗ đậu xe. Lần thứ hai thì đi chung xe.",
        photo: "pine-veil",
      },
      {
        dateLabel: "Tháng 1, 2027",
        title: "Nắng đầu năm",
        story: "Sáng mùng Một, trên đồi, Kiệt hỏi. Minh Anh trả lời trước khi anh nói hết câu.",
      },
    ],
    gallery: [
      ["golden-solstice", "Nắng cuối ngày"],
      ["pine-forest", "Sáng sớm trên đồi"],
      ["pine-veil"],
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
    cover: "luxury-steps",
    story: [
      {
        dateLabel: "Tháng 7, 2021",
        title: "Tin nhắn lúc nửa đêm",
        story: "Nam hỏi Linh còn thức không. Linh bảo ngủ rồi. Hai đứa nhắn tới bốn giờ sáng.",
        photo: "luxury-lights",
      },
      {
        dateLabel: "Tháng 9, 2026",
        title: "Đêm trăng ở Quy Nhơn",
        story: "Trăng tròn, biển lặng, và Nam run tới mức làm rơi nhẫn xuống cát.",
      },
    ],
    gallery: [
      ["luxury-lights", "Lúc lên đèn"],
      ["luxury-steps"],
      ["newsprint-bw", "Bậc thang cũ"],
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
    cover: "heritage-portrait",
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
