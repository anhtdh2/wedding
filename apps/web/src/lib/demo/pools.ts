import type { DressCode } from "@happywed/themes";
import type { ThemeColorTag } from "@happywed/themes/registry";
import type { PhotoSet } from "./photos";

type Chapter = [dateLabel: string, title: string, story: string];

interface Setting {
  /** Where the bride's family and then the groom's family receive their guests. */
  places: Array<[brideVenue: string, brideAddress: string, groomVenue: string, groomAddress: string]>;
  /** How they met, and how it was settled. */
  beginnings: Chapter[];
  promises: Chapter[];
  captions: string[];
}

/** Places and stories that could have led to each photo shoot. */
export const SETTINGS: Record<PhotoSet, Setting> = {
  studio: {
    places: [
      ["Tư gia Nhà Gái", "Quận Phú Nhuận, TP. Hồ Chí Minh", "Sảnh Hoa Trà, nhà hàng tiệc cưới", "Quận 7, TP. Hồ Chí Minh"],
      ["Tư gia Nhà Gái", "Quận Cầu Giấy, Hà Nội", "Trung tâm tiệc cưới bên hồ", "Quận Ba Đình, Hà Nội"],
      ["Tư gia Nhà Gái", "Thành phố Biên Hòa, Đồng Nai", "Nhà hàng sân thượng", "Quận 1, TP. Hồ Chí Minh"],
    ],
    beginnings: [
      ["Tháng 3, 2022", "Chung một chuyến thang máy", "Kẹt giữa tầng bảy và tầng tám mười lăm phút. Đủ để biết tên, quê quán và món ăn khuya yêu thích của nhau."],
      ["Mùa mưa 2021", "Mượn dù quên trả", "Cho mượn cây dù ở bến xe buýt, tuần sau được trả kèm một ly trà nóng. Từ đó cứ mưa là có người đợi."],
      ["Tháng 10, 2020", "Lớp học vẽ tối thứ Năm", "Bài đầu tiên là vẽ người ngồi đối diện. Bức tranh không giống lắm, nhưng vẫn treo trong phòng tới giờ."],
    ],
    promises: [
      ["Tháng 11, 2026", "Câu hỏi trong bếp", "Đang rửa chén thì nghe hỏi: hay mình cưới đi. Tay còn đầy xà phòng mà gật đầu liền."],
      ["Tháng 8, 2026", "Chiếc nhẫn trong hộp cọ", "Nhẫn giấu trong hộp cọ vẽ cũ. Mở ra tưởng ai để quên, quay lại đã thấy có người quỳ."],
      ["Đầu năm 2027", "Hai chùm chìa khóa", "Căn nhà nhỏ vừa nhận, chùm chìa khóa thứ hai có gắn sẵn một chiếc nhẫn."],
    ],
    captions: ["Buổi chụp đầu tiên", "Nắng xiên qua cửa sổ", "Lúc thợ ảnh bảo đừng cười nữa", "Bó rum trắng"],
  },
  stairs: {
    places: [
      ["Tư gia Nhà Gái", "Quận 3, TP. Hồ Chí Minh", "Khách sạn cổ trung tâm, sảnh lớn", "Quận 1, TP. Hồ Chí Minh"],
      ["Tư gia Nhà Gái", "Quận Hoàn Kiếm, Hà Nội", "Nhà hát, sảnh tiệc tầng hai", "Quận Hoàn Kiếm, Hà Nội"],
      ["Tư gia Nhà Gái", "Quận Hải Châu, Đà Nẵng", "Khách sạn bên sông Hàn", "Quận Hải Châu, Đà Nẵng"],
    ],
    beginnings: [
      ["Tháng 12, 2020", "Đêm nhạc cuối năm", "Hai vé lẻ cạnh nhau ở hàng ghế thứ tám. Tan buổi diễn không ai nhớ bản cuối, chỉ nhớ người ngồi bên."],
      ["Mùa thu 2021", "Bữa tiệc của người khác", "Phù rể và phù dâu trong đám cưới một người bạn. Tối đó cả hai cùng trốn ra bậc thang ăn bánh kem."],
      ["Tháng 5, 2022", "Đôi giày cao gót", "Gót giày gãy ngay bậc cuối. Có người cho mượn dép, rồi đưa về tận cổng."],
    ],
    promises: [
      ["Tháng 9, 2026", "Trở lại bậc thang cũ", "Cũng bậc thang ấy, cũng giờ lên đèn. Lần này không phải bánh kem mà là một chiếc nhẫn."],
      ["Tháng 12, 2026", "Bản nhạc xin trước", "Ban nhạc chơi đúng bài của đêm đầu tiên. Hóa ra đã có người dặn từ chiều."],
      ["Tháng 2, 2027", "Hai gia đình gặp nhau", "Hai ông bố nói chuyện cờ tướng suốt bữa, quên mất phải bàn ngày cưới. Hai bà mẹ chốt trong năm phút."],
    ],
    captions: ["Đèn lên lúc sáu giờ", "Bậc thang quen", "Váy dài hơn dự tính", "Trước giờ khách tới", "Bó hoa của mẹ chọn"],
  },
  hanoi: {
    places: [
      ["Tư gia Nhà Gái", "Quận Đống Đa, Hà Nội", "Nhà hàng trong ngõ nhỏ phố cổ", "Quận Hoàn Kiếm, Hà Nội"],
      ["Nhà văn hóa phường", "Quận Hai Bà Trưng, Hà Nội", "Trung tâm tiệc cưới ven hồ", "Quận Tây Hồ, Hà Nội"],
      ["Tư gia Nhà Gái", "Thành phố Nam Định, tỉnh Nam Định", "Nhà hàng sân vườn", "Quận Long Biên, Hà Nội"],
    ],
    beginnings: [
      ["Mùa hoa sữa 2021", "Hỏi đường", "Hỏi đường ra Hàng Mã, được chỉ nhầm sang Hàng Đào. Người chỉ nhầm áy náy quá nên đi cùng luôn."],
      ["Tháng 11, 2020", "Gánh cúc họa mi", "Cùng dừng xe mua bó cúc cuối cùng. Chia đôi bó hoa, rồi chia đôi luôn tách trà vỉa hè."],
      ["Tháng 4, 2022", "Quán phở hết bàn", "Quán đông, ngồi ghép. Một người bỏ hành ra, một người xin hành vào."],
    ],
    promises: [
      ["Tháng 10, 2026", "Vòng hồ thứ một trăm", "Tối nào cũng đi bộ một vòng hồ. Tới vòng thứ một trăm thì có người dừng lại, lấy trong túi ra chiếc nhẫn."],
      ["Tháng 1, 2027", "Ấm trà của ông ngoại", "Ông rót trà, nhìn hai đứa một lúc rồi nói: cưới đi thôi, ông chờ lâu rồi."],
      ["Mùa đông 2026", "Hỏi cưới bên bếp than", "Bắp nướng chưa chín thì đã hỏi xong. Bà bán bắp tặng thêm hai củ khoai."],
    ],
    captions: ["Phố vắng sáng Chủ nhật", "Cười vì vừa trượt chân", "Đi bộ từ nhà ra hồ"],
  },
  heritage: {
    places: [
      ["Tư gia Nhà Gái", "Thành phố Huế, Thừa Thiên Huế", "Nhà rường bên sông Hương", "Thành phố Huế, Thừa Thiên Huế"],
      ["Tư gia Nhà Gái", "Thành phố Hội An, Quảng Nam", "Nhà cổ, sân giếng trời", "Thành phố Hội An, Quảng Nam"],
      ["Tư gia Nhà Gái", "Thị xã Từ Sơn, Bắc Ninh", "Đình làng, sân gạch", "Huyện Đông Anh, Hà Nội"],
      ["Tư gia Nhà Gái", "Thành phố Mỹ Tho, Tiền Giang", "Tư gia Nhà Trai", "Thành phố Bến Tre, tỉnh Bến Tre"],
    ],
    beginnings: [
      ["Rằm tháng Giêng 2022", "Lạc nhau ở hội đèn lồng", "Lạc đoàn, đứng dưới cây đèn cá chép. Người đứng cạnh cũng lạc, thế là đi tìm chung."],
      ["Mùa sen 2021", "Phiên chợ sớm", "Ra chợ mua sen cúng rằm, cô bán hàng gói nhầm hai bó cho hai người. Đổi lại hoa, giữ lại số."],
      ["Tết 2020", "Hai nhà sát vách", "Mẹ sai mang bánh chưng sang hàng xóm. Năm nào cũng sang, riêng năm đó ở lại tới khuya."],
    ],
    promises: [
      ["Mùng 6 tháng Giêng 2027", "Lễ dạm ngõ", "Cơi trầu đặt giữa bàn, hai bên thưa chuyện. Bà nội cười suốt, bảo thế là yên tâm."],
      ["Tháng 11, 2026", "Chiếc vòng của bà", "Bà tháo vòng ngọc đeo cho cháu dâu tương lai trước cả khi cháu trai kịp hỏi."],
      ["Tháng 9, 2026", "Buổi thử áo dài", "Bước ra trong tà áo đỏ, thấy có người đứng lên rồi quên ngồi xuống. Chiều đó hai nhà chọn ngày."],
    ],
    captions: ["Áo dài đỏ ngày ăn hỏi", "Trước hiên nhà cổ", "Bó sen hái từ sớm"],
  },
  pine: {
    places: [
      ["Tư gia Nhà Gái", "Phường 4, Đà Lạt", "Nhà gỗ giữa đồi thông", "Phường 3, Đà Lạt"],
      ["Tư gia Nhà Gái", "Thành phố Bảo Lộc, Lâm Đồng", "Khu vườn trên đồi", "Huyện Lạc Dương, Lâm Đồng"],
      ["Tư gia Nhà Gái", "Thành phố Pleiku, Gia Lai", "Nhà hàng bên hồ", "Huyện Kon Plông, Kon Tum"],
    ],
    beginnings: [
      ["Tháng 12, 2021", "Trượt chân ở đèo", "Cả đoàn leo núi, một người trật chân, một người cõng ba cây số. Hết đau từ cây số đầu nhưng không nói."],
      ["Mùa dã quỳ 2020", "Quán cà phê hết ghế", "Sương xuống, quán còn đúng một bàn cạnh lò sưởi. Hai người lạ ngồi tới lúc quán tắt đèn."],
      ["Tháng 2, 2022", "Đi lạc trong rừng thông", "Điện thoại hết pin, đi theo tiếng guitar thì gặp người đang đàn. Bài hát sai lời mà vẫn hay."],
    ],
    promises: [
      ["Tháng 10, 2026", "Bình minh trên đồi", "Dậy từ bốn giờ sáng để săn mây. Mây không có, nhưng có người mang theo nhẫn."],
      ["Tháng 12, 2026", "Bên lò sưởi cũ", "Vẫn cái bàn cạnh lò sưởi. Chủ quán nhận ra hai đứa trước, mang ra một chiếc bánh nhỏ."],
      ["Tháng 1, 2027", "Lá thư trong vườn", "Trong thư chỉ có một câu hỏi và hai ô trống. Ô còn lại bị gạch mất từ trước."],
    ],
    captions: ["Nắng lọt qua đồi thông", "Gió to, giữ khăn voan mãi", "Sáng sớm hôm đó lạnh mười hai độ"],
  },
  beach: {
    places: [
      ["Tư gia Nhà Gái", "Thành phố Nha Trang, Khánh Hòa", "Bãi biển riêng, tiệc ngoài trời", "Thành phố Nha Trang, Khánh Hòa"],
      ["Tư gia Nhà Gái", "Thành phố Rạch Giá, Kiên Giang", "Khu nghỉ dưỡng ven biển", "Thành phố Phú Quốc, Kiên Giang"],
      ["Tư gia Nhà Gái", "Thành phố Phan Thiết, Bình Thuận", "Nhà hàng trên cát", "Mũi Né, Bình Thuận"],
    ],
    beginnings: [
      ["Hè 2021", "Chuyến tàu ra đảo", "Say sóng ngồi cạnh nhau, chia nhau gói ô mai. Tới bờ thì hết say, chỉ còn ngại."],
      ["Tháng 7, 2022", "Nhặt được chiếc dép", "Sóng cuốn mất một chiếc dép, chiều đó có người mang tới tận quán. Đúng chiếc bên trái."],
      ["Tháng 4, 2020", "Lớp học bơi", "Thầy dạy bơi kiêm luôn chở về mỗi tối. Học xong khóa vẫn chưa chịu bơi một mình."],
    ],
    promises: [
      ["Tháng 9, 2026", "Viết trên cát", "Viết chưa xong câu thì sóng xóa mất nửa. Vẫn đọc được chữ cưới, vậy là đủ."],
      ["Tháng 6, 2026", "Hoàng hôn thứ ba", "Hai chiều đầu trời mưa. Chiều thứ ba mặt trời ra, chiếc nhẫn cũng ra khỏi túi."],
      ["Tháng 1, 2027", "Chiếc thuyền thúng", "Ra tới giữa vịnh mới hỏi, để không chạy đâu được. Mà cũng có định chạy đâu."],
    ],
    captions: ["Nước ấm, gió nhẹ", "Chân đất cả buổi chiều", "Lần thứ mười đi qua đi lại"],
  },
  orchid: {
    places: [
      ["Tư gia Nhà Gái", "Quận Bình Thạnh, TP. Hồ Chí Minh", "Nhà kính giữa vườn lan", "Thành phố Thủ Đức, TP. Hồ Chí Minh"],
      ["Tư gia Nhà Gái", "Quận Ninh Kiều, Cần Thơ", "Khu vườn ven sông", "Quận Bình Thủy, Cần Thơ"],
      ["Tư gia Nhà Gái", "Quận Hà Đông, Hà Nội", "Nhà kính trong trang trại hoa", "Huyện Gia Lâm, Hà Nội"],
    ],
    beginnings: [
      ["Tháng 3, 2021", "Chậu lan sắp héo", "Mang chậu lan tới tiệm hỏi cách cứu. Hoa cứu được, mà tuần nào cũng thấy ghé hỏi thêm."],
      ["Tháng 8, 2022", "Tiệm sách cuối phố", "Hai bàn tay cùng với một cuốn. Người nhường, người đọc xong mang trả kèm mẩu giấy."],
      ["Tháng 1, 2020", "Ca trực đêm giao thừa", "Hai người trực cuối cùng của tòa nhà. Pháo hoa xem qua cửa kính, mì gói ăn chung một tô."],
    ],
    promises: [
      ["Tháng 5, 2026", "Khi chậu lan nở lại", "Đúng ngày cây lan năm nào ra nụ mới, có người mang nó tới, buộc theo chiếc nhẫn."],
      ["Tháng 12, 2026", "Mẩu giấy cuối trang", "Trong cuốn sách mượn lại có mẩu giấy: mình đọc chung cả kệ này nhé."],
      ["Tháng 2, 2027", "Bữa cơm ra mắt", "Hồi hộp quá nên gắp nhầm miếng gừng, vẫn khen ngon. Mẹ cười, bảo thôi nhà mình có thêm con."],
    ],
    captions: ["Trong nhà kính lúc chín giờ sáng", "Hoa lan nở vừa kịp", "Khoảng lặng giữa buổi chụp"],
  },
  harbor: {
    places: [
      ["Tư gia Nhà Gái", "Thành phố Hạ Long, Quảng Ninh", "Du thuyền trên vịnh", "Thành phố Hạ Long, Quảng Ninh"],
      ["Tư gia Nhà Gái", "Quận Lê Chân, Hải Phòng", "Nhà hàng bến cảng", "Quận Hồng Bàng, Hải Phòng"],
      ["Tư gia Nhà Gái", "Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu", "Sân thượng nhìn ra biển", "Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu"],
    ],
    beginnings: [
      ["Tháng 8, 2021", "Chuyến phà cuối", "Lỡ chuyến phà cuối ngày, ngồi chờ tới sáng ở bến. Trời nhiều sao, nói chuyện chưa hết thì phà đã tới."],
      ["Trung thu 2020", "Mượn kính thiên văn", "Câu lạc bộ thiên văn có một chiếc kính, hai người xếp hàng cuối. Trăng lặn mất, đành hẹn tháng sau."],
      ["Tháng 6, 2022", "Tấm ảnh chụp nhầm", "Chụp cảng lúc lên đèn, trong khung lại có một người đang cười. Tìm mãi mới gửi trả được tấm ảnh."],
    ],
    promises: [
      ["Tháng 11, 2026", "Đêm không trăng", "Trời tối đủ để thấy hết sao, và đủ để giấu cái hộp nhỏ tới phút cuối."],
      ["Tháng 9, 2026", "Ngọn hải đăng", "Leo hai trăm bậc, thở không ra hơi nên câu hỏi phải nói hai lần."],
      ["Tháng 1, 2027", "Tàu cập bến", "Vừa đi công tác về, chưa kịp cất hành lý đã hỏi: cưới nhé. Người ra đón gật đầu."],
    ],
    captions: ["Thành phố lên đèn", "Gió đêm trên bến cảng", "Trước khi trời tối hẳn"],
  },
  candle: {
    places: [
      ["Tư gia Nhà Gái", "Quận 10, TP. Hồ Chí Minh", "Hầm rượu, phòng tiệc nến", "Quận 2, TP. Hồ Chí Minh"],
      ["Tư gia Nhà Gái", "Quận Thanh Xuân, Hà Nội", "Biệt thự cổ, sảnh nến", "Quận Ba Đình, Hà Nội"],
      ["Tư gia Nhà Gái", "Quận Sơn Trà, Đà Nẵng", "Nhà hàng trên đồi", "Quận Ngũ Hành Sơn, Đà Nẵng"],
    ],
    beginnings: [
      ["Tháng 10, 2021", "Tối mất điện", "Cả quán tắt đèn, chủ quán thắp nến. Lúc điện sáng lại, chẳng ai muốn đứng dậy."],
      ["Tháng 2, 2020", "Bàn số bảy", "Bếp nhầm món của hai bàn cạnh nhau. Đổi đĩa cho nhau, rồi kéo ghế ngồi chung."],
      ["Mùa đông 2022", "Tiệm đĩa than", "Cùng tìm một chiếc đĩa cũ, tiệm chỉ còn một. Mua chung, hẹn mỗi người giữ một tuần."],
    ],
    promises: [
      ["Tháng 10, 2026", "Lại một tối mất điện", "Lần này là cố ý. Nến thắp sẵn, chủ quán đứng sau quầy cười suốt."],
      ["Tháng 12, 2026", "Mặt B của chiếc đĩa", "Hết mặt A thì lật đĩa, trong bìa có chiếc nhẫn dán bằng băng keo giấy."],
      ["Tháng 2, 2027", "Bàn số bảy, năm năm sau", "Vẫn bàn cũ, món cũ, đĩa để nhầm như cũ. Chỉ có câu hỏi là mới."],
    ],
    captions: ["Trước bữa tối", "Một trăm ngọn nến", "Gần thế này thôi"],
  },
  cliff: {
    places: [
      ["Tư gia Nhà Gái", "Thành phố Quy Nhơn, Bình Định", "Bãi cỏ nhìn ra biển", "Thành phố Quy Nhơn, Bình Định"],
      ["Tư gia Nhà Gái", "Thành phố Tuy Hòa, Phú Yên", "Sân cỏ khu nghỉ dưỡng", "Huyện Tuy An, Phú Yên"],
      ["Tư gia Nhà Gái", "Thành phố Quảng Ngãi, tỉnh Quảng Ngãi", "Nhà vườn cạnh biển", "Huyện đảo Lý Sơn, Quảng Ngãi"],
    ],
    beginnings: [
      ["Tháng 6, 2021", "Xe hết xăng giữa đường biển", "Một người dắt xe, một người dừng lại chia cho nửa bình xăng. Đi cùng tới trạm, rồi đi cùng tới giờ."],
      ["Tháng 3, 2022", "Ngày dọn rác bãi biển", "Nhóm tình nguyện thiếu găng tay, đeo chung một đôi, mỗi người một chiếc."],
      ["Hè 2020", "Diều mắc cây", "Leo lên gỡ giúp con diều cho đám nhỏ. Xuống tới nơi mới biết cô giáo của đám nhỏ đứng đó từ đầu."],
    ],
    promises: [
      ["Tháng 7, 2026", "Trên mỏm đá quen", "Gió to quá nghe không rõ. Hỏi lại lần nữa thì cả đoàn khách bên cạnh vỗ tay."],
      ["Tháng 11, 2026", "Con diều có đuôi dài", "Đuôi diều buộc một dải giấy. Kéo xuống mới thấy câu hỏi viết bằng bút lông xanh."],
      ["Tháng 1, 2027", "Bình xăng nửa đầy", "Mang tặng lại nửa bình xăng năm nào, bảo: phần còn lại đi chung cả đời nhé."],
    ],
    captions: ["Cười vì gió thổi bay khăn", "Hoa dại hái bên đường", "Biển hôm đó xanh lạ"],
  },
  garnet: {
    places: [
      ["Tư gia Nhà Gái", "Thành phố Vinh, Nghệ An", "Trung tâm hội nghị tiệc cưới", "Thành phố Vinh, Nghệ An"],
      ["Tư gia Nhà Gái", "Quận 5, TP. Hồ Chí Minh", "Nhà hàng tiệc cưới, sảnh Mẫu Đơn", "Quận 5, TP. Hồ Chí Minh"],
      ["Tư gia Nhà Gái", "Thành phố Thái Nguyên, tỉnh Thái Nguyên", "Khách sạn trung tâm, sảnh Hồng Ngọc", "Thành phố Thái Nguyên, tỉnh Thái Nguyên"],
    ],
    beginnings: [
      ["Tháng 1, 2022", "Đội văn nghệ cơ quan", "Bị xếp hát song ca vì cao bằng nhau. Hát lệch nhịp cả tháng, tới hôm diễn thì khớp."],
      ["Tháng 9, 2020", "Bạn cùng bàn cũ", "Gặp lại ở buổi họp lớp sau mười năm. Vẫn nhớ người kia thích ăn kem dâu."],
      ["Tháng 11, 2021", "Bó hoa giao nhầm", "Shipper giao nhầm địa chỉ. Mang bó hoa trà sang trả, được mời vào uống nước."],
    ],
    promises: [
      ["Tháng 11, 2026", "Lần này không giao nhầm", "Cũng bó hoa trà đỏ, đúng tên, đúng nhà, kèm một chiếc nhẫn."],
      ["Tháng 8, 2026", "Song ca lần thứ hai", "Tiệc cuối quý, cầm micro lên không hát mà hỏi. Cả phòng im một giây rồi hò reo."],
      ["Tháng 2, 2027", "Cuốn lưu bút", "Lật lại lưu bút lớp Chín, dòng cuối viết: sau này mời tớ ăn cưới. Giờ thì mời thật."],
    ],
    captions: ["Hoa trà đỏ", "Chỉnh lại nơ lần cuối", "Đứng nghiêm được đúng ba giây"],
  },
};

export type Voice = "formal" | "warm" | "playful" | "poetic" | "magazine" | "gala";

export const TAGLINES: Record<Voice, string[]> = {
  formal: [
    "Trân trọng kính mời quý khách tới dự bữa tiệc mừng của hai gia đình",
    "Kính mời quý khách tới chung vui cùng gia đình chúng tôi",
    "Sự hiện diện của quý khách là niềm vui của hai họ",
  ],
  warm: [
    "Tụi mình về chung một nhà, mời bạn tới chung vui",
    "Ngày này mà thiếu bạn thì buồn lắm",
    "Có một bàn tiệc, và một chỗ đã để sẵn cho bạn",
    "Tới ăn với tụi mình một bữa cơm cưới nhé",
  ],
  playful: [
    "Tụi mình cưới nha, bạn khỏi giục nữa!",
    "Nhà trai có cỗ, nhà gái có hoa, còn thiếu mỗi bạn",
    "Lần này không phải thả thính, cưới thật",
    "Đói bụng thì tới, vui bụng thì ở lại lâu lâu",
  ],
  poetic: [
    "Đi qua bao mùa nắng, cuối cùng cũng tới ngày này",
    "Một ngày bình thường, bỗng thành ngày của tụi mình",
    "Gió vừa đủ mát, người vừa đủ thương",
    "Mời bạn đứng cạnh tụi mình trong một buổi chiều đẹp",
  ],
  magazine: [
    "Hai cái tên, một trang mới",
    "Câu chuyện này còn dài, mời bạn đọc từ chương đầu",
    "Số này chỉ in một lần, dành tặng người thân",
  ],
  gala: [
    "Trân trọng kính mời bạn tới dự buổi tối của chúng tôi",
    "Một bữa tối dưới ánh nến, cùng những người thân nhất",
    "Hẹn bạn khi thành phố lên đèn",
  ],
};

export const PARENTS: Array<[groomParents: string, brideParents: string]> = [
  ["Ông Nguyễn Đức Lương\nBà Trần Thị Hòa", "Ông Lê Quang Tiến\nBà Phạm Thị Nhàn"],
  ["Ông Hoàng Văn Bình\nBà Đỗ Thị Thảo", "Ông Vũ Đình Chính\nBà Ngô Thị Loan"],
  ["Ông Phan Thanh Liêm\nBà Huỳnh Thị Tuyết", "Ông Võ Văn Hậu\nBà Đặng Thị Sáu"],
  ["Ông Bùi Xuân Thắng\nBà Lý Thị Dung", "Ông Trịnh Công Định\nBà Mai Thị Lựu"],
  ["Ông Tôn Thất Hiền\nBà Nguyễn Thị Diệu", "Ông Hồ Đắc Tuấn\nBà Lê Thị Cẩm"],
];

const NOTES: Record<ThemeColorTag, [note: string, colors: string[]]> = {
  CREAM: ["Kem, be hoặc nâu nhạt cho hợp ảnh chụp chung.", ["#F4EDE0", "#DCCBB2", "#B59A78", "#7D6A55"]],
  RED: ["Đỏ, hồng đậm hoặc vàng kem đều đẹp.", ["#9E1B24", "#D9A441", "#F3DEC0", "#5C2A22"]],
  BLUSH: ["Hồng nhạt, tím khói hoặc trắng kem.", ["#F2C9C8", "#D9A0AC", "#B9A3C9", "#F8EFE8"]],
  BLUE: ["Xanh biển, xanh nhạt hoặc trắng.", ["#2F5878", "#8FB1D0", "#DCE8F2", "#F7F4EC"]],
  GREEN: ["Xanh lá, xanh rêu hoặc be.", ["#45604C", "#9DB295", "#DDE3D0", "#EFE6D3"]],
  BROWN: ["Nâu, cam đất hoặc vàng cát.", ["#7A4E2B", "#C27B57", "#E3C9A6", "#F4E9D9"]],
  DARK: ["Đen, xanh đêm hoặc ánh kim. Xin chừa màu trắng cho cô dâu.", ["#16181D", "#2C3A57", "#C9AE78", "#8C8D92"]],
  GOLD: ["Vàng nhạt, kem hoặc đỏ rượu.", ["#E8CE8A", "#C79A45", "#FBF3DC", "#7A1626"]],
};

const DRESS_TITLES: Record<Voice, string> = {
  formal: "Trang phục gợi ý",
  warm: "Mặc gì cho hợp?",
  playful: "Hôm đó mặc gì?",
  poetic: "Gam màu hôm ấy",
  magazine: "Trang phục",
  gala: "Trang phục dạ tiệc",
};

export function getDressCode(voice: Voice, colorTag: ThemeColorTag): DressCode {
  const [note, colors] = NOTES[colorTag];
  return { title: DRESS_TITLES[voice], note, colors };
}

export const MUSIC: Record<Voice, string> = {
  formal: "/music/canon-in-d.mp3",
  warm: "/music/prelude-in-c.mp3",
  playful: "/music/minuet-in-g.mp3",
  poetic: "/music/gymnopedie-no-1.mp3",
  magazine: "/music/gymnopedie-no-1.mp3",
  gala: "/music/canon-in-d.mp3",
};
