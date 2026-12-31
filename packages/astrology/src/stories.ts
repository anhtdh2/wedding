import { NGU_HANH_LABELS_VI } from "./lunar";
import type { CoupleSynergyResult, PersonAstrologyProfile, WesternElement, ZodiacSign } from "./types";

/*
 * The stories told on the astrology page. They describe how a person loves, never what will happen to them:
 * nothing here predicts, warns, or ranks one birth date above another.
 */

export interface SignStory {
  /** Who this person is in a home, as a name of their own. */
  title: string;
  story: string;
  /** What few people notice about them. */
  unseen: string;
  /** The sentence they have been waiting to hear. */
  longsToHear: string;
}

export const SIGN_STORIES: Record<ZodiacSign, SignStory> = {
  ARIES: {
    title: "Người nói thương trước",
    story:
      "Bạn thường là người nhắn trước, hẹn trước, và cũng xin lỗi trước. Thương ai là muốn chạy tới ngay, trời mưa cũng chạy. Có lần bị bảo là nóng vội, nhưng chính cái vội ấy đã kéo hai người lại gần nhau.",
    unseen: "Sau vẻ gan lì, bạn sợ nhất là phải cố gắng một mình.",
    longsToHear: "Có mình đây rồi.",
  },
  TAURUS: {
    title: "Người ở lại",
    story:
      "Bạn không hứa nhiều. Bạn nhớ người kia uống cà phê ít đường, để phần miếng ngon nhất, và vẫn ở đó sau khi cuộc vui tan. Người ta chậm hiểu rằng đó là cách bạn nói thương, nhưng hiểu rồi thì không muốn rời.",
    unseen: "Bạn im lặng vì cần thêm chút thời gian để nói cho đúng.",
    longsToHear: "Cứ từ từ, mình chờ được.",
  },
  GEMINI: {
    title: "Người kể chuyện tới khuya",
    story:
      "Với bạn, thương nhau là còn chuyện để kể. Bạn gửi cho người ấy một tấm ảnh đám mây, một câu đùa, một bài hát nghe dở, cả ngày không hết. Nhiều người nghĩ bạn mau chán, thật ra bạn đang tìm một người chịu nghe tới cuối.",
    unseen: "Khi bạn bỗng ít nói, đó là lúc bạn cần được hỏi han nhất.",
    longsToHear: "Rồi sao nữa, kể tiếp đi.",
  },
  CANCER: {
    title: "Người giữ lửa trong nhà",
    story:
      "Bạn nhớ ngày giỗ, nhớ ai dị ứng tôm, nhớ cả câu lỡ lời từ ba năm trước. Bạn thương bằng nồi canh còn nóng và ngọn đèn để sẵn ngoài hiên. Có hôm lo cho cả nhà xong, bạn mới nhận ra chưa ai hỏi mình ăn gì chưa.",
    unseen: "Bạn nhớ lâu chuyện buồn, vì đã thương thì thương rất kỹ.",
    longsToHear: "Hôm nay để mình nấu cho.",
  },
  LEO: {
    title: "Người thắp sáng căn phòng",
    story:
      "Có bạn thì bữa tiệc mới thành tiệc. Bạn thương ai là muốn cả thế giới biết, khoe người ấy còn nhiều hơn khoe mình. Ít ai thấy những tối bạn về nhà, thôi cười, và chỉ muốn dựa vào một người.",
    unseen: "Một lời chê từ người mình thương có thể làm bạn mất ngủ.",
    longsToHear: "Mình tự hào về bạn.",
  },
  VIRGO: {
    title: "Người để ý từng chút",
    story:
      "Bạn thấy chiếc cúc áo sắp rơi trước cả người đang mặc nó. Bạn thương bằng danh sách việc cần làm, bằng vỉ thuốc cảm để sẵn trong túi, bằng câu “về tới nhà nhắn nha”. Bạn khó tính, mà khó nhất vẫn là với chính mình.",
    unseen: "Bạn ít khi nhờ ai giúp, rồi lại mong có người tự nhận ra.",
    longsToHear: "Vậy là đủ tốt rồi, nghỉ đi.",
  },
  LIBRA: {
    title: "Người giữ hòa khí",
    story:
      "Bạn nghe được cả hai phía của một cuộc cãi nhau, và thường là người làm không khí nhẹ lại sau đó. Bạn thương bằng sự dịu dàng có để tâm: chọn đúng chỗ ngồi, đúng bài hát, đúng lúc để im lặng.",
    unseen: "Câu “gì cũng được” của bạn đôi khi giấu một điều bạn rất muốn mà ngại nói.",
    longsToHear: "Lần này mình theo ý bạn.",
  },
  SCORPIO: {
    title: "Người thương tới cùng",
    story:
      "Bạn không thương lưng chừng. Trước khi mở lòng, bạn quan sát rất lâu. Mở rồi thì giữ lời tới cùng. Người ta bảo bạn khó đoán, còn ai ở cạnh đủ lâu sẽ biết bạn chỉ kể điều thật cho người thật.",
    unseen: "Bạn giỏi giữ bí mật của người khác, và thường giữ luôn cả nỗi buồn của mình.",
    longsToHear: "Cứ nói thật, mình không đi đâu hết.",
  },
  SAGITTARIUS: {
    title: "Người mở cửa sổ",
    story:
      "Bạn là vé xe đặt lúc nửa đêm, là câu “đi không?” giữa một ngày chán ngắt. Thương bạn là được rủ đi xem thế giới rộng hơn một chút. Bạn từng sợ có nhà là hết đường, cho tới khi gặp một người muốn đi cùng.",
    unseen: "Bạn hay đùa lúc xúc động, vì nói thẳng ra thì ngượng.",
    longsToHear: "Đi đâu cũng được, miễn đi với nhau.",
  },
  CAPRICORN: {
    title: "Người xây từng viên gạch",
    story:
      "Bạn tính chuyện mười năm trong lúc người khác tính chuyện cuối tuần. Bạn thương bằng những hôm về trễ, bằng sổ tiết kiệm, bằng lời hứa nói ít mà làm đủ. Nhiều người khen bạn giỏi, ít người hỏi bạn có mệt không.",
    unseen: "Bạn học làm người lớn từ sớm, nên rất quý ai cho mình được trẻ con.",
    longsToHear: "Để đó, hôm nay mình lo.",
  },
  AQUARIUS: {
    title: "Người thương theo cách riêng",
    story:
      "Bạn không thích làm theo khuôn, kể cả chuyện yêu. Bạn có thể quên ngày kỷ niệm mà nhớ rõ giấc mơ người ấy kể sáng hôm đó. Với bạn, đi cạnh nhau mà mỗi người vẫn là chính mình mới là gần.",
    unseen: "Có lúc bạn tỏ ra không cần ai, chỉ vì chưa biết phải nhờ thế nào.",
    longsToHear: "Bạn cứ là bạn thôi.",
  },
  PISCES: {
    title: "Người nghe được điều chưa nói",
    story:
      "Bạn biết người kia buồn từ cách họ đặt chìa khóa xuống bàn. Bạn thương bằng cách ngồi cạnh, không hỏi dồn. Bạn mơ mộng, nhưng chính bạn nhắc cả nhà rằng một ngày không chỉ có việc phải làm.",
    unseen: "Bạn gánh cảm xúc của người khác, rồi quên mất cái nào là của mình.",
    longsToHear: "Kể mình nghe chuyện của bạn đi.",
  },
};

/** First and last day of each sign, as [month, day], in the order of the year's wheel. */
export const SIGN_PERIODS: Record<ZodiacSign, [from: [number, number], to: [number, number]]> = {
  ARIES: [[3, 21], [4, 19]],
  TAURUS: [[4, 20], [5, 20]],
  GEMINI: [[5, 21], [6, 20]],
  CANCER: [[6, 21], [7, 22]],
  LEO: [[7, 23], [8, 22]],
  VIRGO: [[8, 23], [9, 22]],
  LIBRA: [[9, 23], [10, 22]],
  SCORPIO: [[10, 23], [11, 21]],
  SAGITTARIUS: [[11, 22], [12, 21]],
  CAPRICORN: [[12, 22], [1, 19]],
  AQUARIUS: [[1, 20], [2, 18]],
  PISCES: [[2, 19], [3, 20]],
};

/** Keyed by the earthly branch of the birth year. */
export const CHI_STORIES: Record<string, string> = {
  Tý: "Tuổi Tý để ý điều nhỏ, và luôn có sẵn một kế hoạch dự phòng.",
  Sửu: "Tuổi Sửu đã nhận việc gì là làm tới nơi, ít than.",
  Dần: "Tuổi Dần đứng ra trước khi được nhờ, nhất là khi người nhà bị thiệt.",
  Mão: "Tuổi Mão nhẹ nhàng, tránh to tiếng, nhưng đã quyết thì khó lay.",
  Thìn: "Tuổi Thìn nghĩ lớn, và hay kéo cả nhà cùng mơ lớn theo.",
  Tỵ: "Tuổi Tỵ nhìn người rất kỹ, nói ít mà trúng.",
  Ngọ: "Tuổi Ngọ khó ngồi yên, có mặt ở đâu là ở đó vui.",
  Mùi: "Tuổi Mùi mềm lòng, thích làm đẹp chỗ mình ở và người mình thương.",
  Thân: "Tuổi Thân nhanh trí, chuyện rối tới tay cũng có cách gỡ.",
  Dậu: "Tuổi Dậu chỉn chu, nói thẳng, và thẳng vì thương.",
  Tuất: "Tuổi Tuất trung thành, thương ai là đứng về phía người đó.",
  Hợi: "Tuổi Hợi rộng lòng, cho đi mà ít khi nhắc lại.",
};

/** The picture each of the thirty nạp âm carries in its name, read as a trait. */
export const NAP_AM_STORIES: Record<string, string> = {
  "Hải Trung Kim": "Vàng nằm dưới đáy biển: điều quý nhất ở bạn, phải ở gần đủ lâu mới thấy.",
  "Lư Trung Hỏa": "Lửa trong lò: ấm đều, giữ được cả căn bếp qua mùa lạnh.",
  "Đại Lâm Mộc": "Cây trong rừng lớn: có người thân quanh mình là xanh.",
  "Lộ Bàng Thổ": "Đất ven đường: ai đi ngang cũng được bạn cho một chỗ nghỉ.",
  "Kiếm Phong Kim": "Vàng đầu mũi kiếm: sắc sảo, và chỉ rút ra khi cần che chở ai đó.",
  "Sơn Đầu Hỏa": "Lửa trên đỉnh núi: ở xa vẫn thấy, người lạc đường nhìn vào mà về.",
  "Giản Hạ Thủy": "Nước khe dưới núi: trong, kín tiếng, chảy hoài không cạn.",
  "Thành Đầu Thổ": "Đất trên tường thành: có bạn đứng đó, người trong nhà ngủ ngon hơn.",
  "Bạch Lạp Kim": "Vàng vừa rời lò: còn nóng, còn mềm, và đang thành hình từng ngày.",
  "Dương Liễu Mộc": "Cây dương liễu: mềm trước gió, gió qua rồi vẫn đứng đó.",
  "Tuyền Trung Thủy": "Nước trong suối: mát lành, cho mãi mà không kể công.",
  "Ốc Thượng Thổ": "Đất trên mái nhà: che mưa che nắng, mà ít ai nhớ ngước lên cảm ơn.",
  "Tích Lịch Hỏa": "Lửa sấm sét: tới bất ngờ, làm sáng cả một vùng trời.",
  "Tùng Bách Mộc": "Cây tùng cây bách: càng lạnh càng thấy vững.",
  "Trường Lưu Thủy": "Dòng nước chảy dài: không ồn ào, và chưa bao giờ dừng lại.",
  "Sa Trung Kim": "Vàng trong cát: ai kiên nhẫn đãi rồi mới biết mình may.",
  "Sơn Hạ Hỏa": "Lửa dưới chân núi: không phô ra, vừa đủ ấm cho người ngồi gần.",
  "Bình Địa Mộc": "Cây giữa đồng bằng: dễ gần, cho bóng mát, ai cũng muốn ghé lại.",
  "Bích Thượng Thổ": "Đất trên vách: lặng lẽ dựng nên bốn bức tường của một mái nhà.",
  "Kim Bạch Kim": "Vàng lá: mỏng và sáng, dát lên điều gì là điều đó đẹp thêm.",
  "Phú Đăng Hỏa": "Lửa ngọn đèn: nhỏ thôi, nhưng là ánh sáng người ta mong khi về tối.",
  "Thiên Hà Thủy": "Nước trên trời: rơi xuống đúng lúc đất cần mưa.",
  "Đại Trạch Thổ": "Đất cồn bãi rộng: chứa được nhiều chuyện của nhiều người.",
  "Thoa Xuyến Kim": "Vàng làm trâm, làm xuyến: sinh ra để được nâng niu và để dành.",
  "Tang Đố Mộc": "Cây dâu: lá nuôi tằm, tằm nhả tơ, qua tay bạn cái gì cũng thành có ích.",
  "Đại Khê Thủy": "Nước khe lớn: gặp đá thì vòng, vòng mãi rồi cũng ra tới sông.",
  "Sa Trung Thổ": "Đất pha cát: nhẹ và ấm, nhiều loài cây bén rễ được ở đó.",
  "Thiên Thượng Hỏa": "Lửa trên trời: là nắng, chia cho mọi người mà không vơi.",
  "Thạch Lựu Mộc": "Cây thạch lựu: ngoài cứng cáp, trong đầy những hạt đỏ mọng.",
  "Đại Hải Thủy": "Nước biển lớn: sông nào đổ về cũng nhận, sâu tới đâu chỉ bạn biết.",
};

export interface PairStory {
  title: string;
  story: string;
  /** Where the two of them get stuck. */
  friction: string;
  /** A small habit that helps. */
  habit: string;
  /** One line they could print on the invitation. */
  invitationLine: string;
}

const ELEMENT_ORDER: WesternElement[] = ["FIRE", "WATER", "EARTH", "AIR"];

export const PAIR_STORIES: Record<string, PairStory> = {
  "FIRE+FIRE": {
    title: "Hai ngọn lửa một căn bếp",
    story:
      "Nhà của hai bạn sẽ hiếm khi im ắng. Cùng háo hức, cùng muốn làm liền, và cùng không chịu thua. Người ngoài nhìn vào thấy ồn, người trong nhà chỉ thấy vui.",
    friction: "Cãi nhau thì to mà mau nguội. Khó nhất là ai xuống nước trước.",
    habit: "Ai bình tĩnh trước thì rót cho người kia ly nước.",
    invitationLine: "Hai đứa nóng tính, gặp nhau lại thấy ấm.",
  },
  "FIRE+WATER": {
    title: "Người ấm lên, người dịu lại",
    story:
      "Một người nói rồi mới nghĩ, một người nghĩ hoài chưa nói. Vậy mà ở cạnh nhau, người này học được cách chờ, người kia học được cách nói ra.",
    friction: "Lúc giận, một người muốn giải quyết ngay, một người cần đi một vòng.",
    habit: "Hẹn nhau một giờ cụ thể để nói tiếp, rồi giữ đúng giờ đó.",
    invitationLine: "Một người ấm lên, một người dịu lại, thành một nhà.",
  },
  "FIRE+EARTH": {
    title: "Người muốn đi, người muốn xây",
    story:
      "Một người kéo đi, một người giữ lại, nhờ vậy mà đi được xa. Người này mang về ý tưởng, người kia biến nó thành căn nhà có thật.",
    friction: "Người thì thấy chậm quá, người thì thấy nhanh quá.",
    habit: "Chuyện lớn ngủ một đêm rồi quyết. Chuyện nhỏ cứ để người nhanh làm.",
    invitationLine: "Một người muốn đi, một người muốn xây. Tụi mình chọn cả hai.",
  },
  "FIRE+AIR": {
    title: "Lửa gặp gió",
    story:
      "Một người nhóm, một người thổi bùng lên. Hai bạn dễ bật cười giữa lúc nghiêm túc, và có cả một danh sách nơi muốn tới.",
    friction: "Bắt đầu thì nhiều, xong thì ít. Việc nhà cũng vậy.",
    habit: "Mỗi tuần chọn một việc, hai người cùng làm cho xong.",
    invitationLine: "Gặp nhau rồi, chuyện gì cũng muốn làm thử.",
  },
  "WATER+WATER": {
    title: "Hai dòng nước chung một bến",
    story:
      "Hai bạn hiểu nhau mà ít cần giải thích. Một người thở dài, người kia đã biết vì sao, và đã đi pha trà.",
    friction: "Khi cả hai cùng buồn thì nhà im rất lâu.",
    habit: "Nói ra một câu thôi, dù vụng, vẫn hơn để người kia đoán.",
    invitationLine: "Có những điều không cần nói, vì người kia đã nghe.",
  },
  "WATER+EARTH": {
    title: "Nước có bờ, đất có hoa",
    story:
      "Một người lo cho chắc, một người nhắc nhau đừng quên thương. Nhờ người này mà nhà vững, nhờ người kia mà nhà ấm.",
    friction: "Người cần nghe một lời, người lại trả lời bằng việc làm.",
    habit: "Làm xong rồi, nhớ nói thêm một câu.",
    invitationLine: "Có bờ rồi, nước thôi không lạc nữa.",
  },
  "WATER+AIR": {
    title: "Người hay nghĩ, người hay thương",
    story:
      "Một người cảm bằng lòng, một người hiểu bằng lời. Nói chuyện với nhau xong, cả hai đều thấy mình rộng ra một chút.",
    friction: "Có lúc người này cần được ôm thì người kia đang phân tích.",
    habit: "Hỏi trước một câu: muốn mình nghe, hay muốn mình giúp?",
    invitationLine: "Người hay nghĩ gặp người hay thương.",
  },
  "EARTH+EARTH": {
    title: "Hai mảnh đất liền nhau",
    story:
      "Hai bạn xây nhà bằng những điều đều đặn: bữa cơm đúng giờ, hóa đơn trả đúng hạn, lời hứa giữ đúng lời. Bình thường, và quý ở chỗ bình thường.",
    friction: "Đều đặn lâu ngày dễ quên hẹn hò.",
    habit: "Mỗi tháng để trống một buổi tối, không bàn chuyện nhà.",
    invitationLine: "Thương nhau từ những điều đều đặn.",
  },
  "EARTH+AIR": {
    title: "Người có kế hoạch, người có khoảng trời",
    story:
      "Một người thích biết trước ngày mai, một người thích để ngỏ. Nhờ người này mà có chỗ để về, nhờ người kia mà không quên đi chơi.",
    friction: "Đổi ý phút chót là chuyện vui với người này, là chuyện mệt với người kia.",
    habit: "Người đổi báo sớm một chút, người chờ chịu đổi một chút.",
    invitationLine: "Đi đâu cũng được, vì đã có chỗ để về.",
  },
  "AIR+AIR": {
    title: "Câu chuyện chưa có hồi kết",
    story:
      "Hai bạn có thể nói tới hai giờ sáng về một điều chẳng để làm gì. Cùng tự do, cùng tò mò, và ít khi chán nhau.",
    friction: "Gặp chuyện khó, cả hai cùng khéo léo lảng đi.",
    habit: "Chuyện khó thì nói trong lúc đi dạo, khỏi phải nhìn thẳng nhau.",
    invitationLine: "Nói chuyện hoài chưa hết, nên tụi mình cưới.",
  },
};

export interface PersonStory extends SignStory {
  /** What the year of birth and its nạp âm add. */
  yearStory: string;
  napAmStory: string;
}

export function getPersonStory({ zodiac, eastern }: PersonAstrologyProfile): PersonStory {
  return {
    ...SIGN_STORIES[zodiac.sign],
    yearStory: CHI_STORIES[eastern.chi] ?? "",
    napAmStory: NAP_AM_STORIES[eastern.napAmVi] ?? `Mệnh ${NGU_HANH_LABELS_VI[eastern.nguHanh]}.`,
  };
}

export function getPairStory({ groom, bride }: Pick<CoupleSynergyResult, "groom" | "bride">): PairStory {
  const key = [groom.zodiac.element, bride.zodiac.element]
    .sort((a, b) => ELEMENT_ORDER.indexOf(a) - ELEMENT_ORDER.indexOf(b))
    .join("+");
  return PAIR_STORIES[key]!;
}
