<p align="center">
  <a href="https://malcohelper.github.io/amusic-release/"><img src="docs/assets/banner.svg" alt="amusic — Lossless · Hi-Res · Dolby Atmos → FLAC, ngay trong Terminal" width="100%"></a>
</p>

<p align="center">
  <a href="https://malcohelper.github.io/amusic-release/"><b>Trang giới thiệu</b></a> ·
  <a href="https://github.com/malcohelper/amusic-release/releases/latest">Bản mới nhất</a> ·
  <a href="#cài-đặt">Cài đặt</a> ·
  <a href="#dùng">Cách dùng</a>
</p>

# amusic

Tải nhạc Apple Music chất lượng cao (ALAC/Hi-Res → FLAC, Dolby Atmos, AAC) với
giao diện dòng lệnh gọn — tìm, chọn chất lượng, và hàng đợi tải. Dành cho macOS
Apple Silicon.

> Cần **token kích hoạt** do người cấp phần mềm phát cho bạn.

<p align="center">
  <img src="docs/assets/terminal.svg" alt="Giao diện amusic: kết quả tìm album kèm nhãn Hi-Res/Lossless/Atmos và hàng đợi tải đang đổi sang FLAC" width="100%">
</p>

## Cài đặt

```bash
/bin/zsh -c "$(curl -fsSL https://raw.githubusercontent.com/malcohelper/amusic-release/main/install.sh)"
```

Lệnh này tải bản mới nhất về `~/Applications/amusic` và tạo lệnh `amusic`.

## Kích hoạt (lần đầu)

1. Chạy:
   ```bash
   amusic
   ```
2. Màn hình hiện **Machine ID** của máy bạn (dạng `JIYG-YZGD-GZC`). **Gửi ID này
   cho người cấp token.**
3. Họ gửi lại một chuỗi `AMUSIC-...`. Dán vào ô **Token** rồi Enter.
4. Xong — token được lưu ở `~/.amusic/license`, lần sau mở là vào thẳng.

> Token khoá theo máy: chỉ chạy trên đúng máy đã lấy Machine ID, không dùng
> chung cho máy khác được.

## Đăng nhập Apple Music

Lần đầu wrapper chưa đăng nhập. Trong `amusic` nhấn **ctrl+l**, nhập Apple ID +
mật khẩu (nhập mã 2FA khi được hỏi). Mật khẩu chỉ gửi cho wrapper chạy nội bộ
trên máy bạn, không gửi đi đâu khác.

## Dùng

- Gõ để **tìm** bài hát / album / nghệ sĩ — `tab` để đổi loại. Gõ có dấu được
  (Telex/VNI của macOS), ví dụ `Khói`; gõ không dấu `Khoi` cũng ra.
- `enter` chọn bài → chọn chất lượng; `enter` trên album để **chọn từng bài**.
- **FLAC / ALAC:** mặc định bản Lossless được lưu dạng `.flac` (ffmpeg đã kèm sẵn
  trong app, không cần cài gì). Muốn giữ ALAC `.m4a` thì trong bảng chọn chất
  lượng bấm `f` — app nhớ lựa chọn cho lần sau, bấm `f` lần nữa để quay lại FLAC.
  Bản AAC/Atmos luôn giữ `.m4a`.
- `ctrl+d` trên một album trong danh sách → **tải cả album** luôn, không cần mở.
- **Xem trước khi tải:** mở album (`enter`) để thấy ngày phát hành, hãng đĩa,
  ghi chú của Apple Music, chất lượng thật (vd 24-bit/96 kHz Hi-Res, có Atmos
  không) kèm **dung lượng ước tính**, bao nhiêu bài có lời (lời đồng bộ). Dòng
  `▸` dưới danh sách là chi tiết bài đang chọn: chất lượng, dung lượng, người sáng tác.
- **Nghe thử 1:30 với player mini:** `p` trong danh sách bài của album để nghe /
  tạm dừng / nghe tiếp, `←→` tua, `s` tắt. Ở kết quả tìm là `ctrl+n`,
  `shift+←→` và `ctrl+x`. Hết bài tự qua bài kế, sóng nhạc nhảy theo bài.
- **Phiên bản khác** (Deluxe, Remaster…): bấm `v` khi đang mở album.
- **✓ Đã có trên máy:** kết quả tìm và danh sách bài đánh dấu `✓ FLAC`,
  `✓ 5/21 FLAC`… cho những gì đã nằm trong thư mục nhạc. Bảng chọn chất lượng
  cũng báo dung lượng cần, ổ còn trống và cảnh báo nếu không đủ chỗ.
- **Chọn nhiều album/bài cùng lúc:** bấm `↓` để vào danh sách kết quả (cả danh
  sách album của nghệ sĩ), rồi `space` để chọn/bỏ từng mục, `ctrl+a` chọn tất cả,
  `esc` bỏ chọn. `enter` chọn chất lượng một lần, mỗi mục thành một lượt tải.
  Gõ chữ bất kỳ là quay lại ô tìm kiếm.
- Dán **link** Apple Music (bài / album / playlist / nghệ sĩ) rồi `enter`.
- `ctrl+t` xem **hàng đợi** — vừa tải vừa tìm thêm bài khác được.
- `ctrl+s` đổi **nơi lưu nhạc**: gõ/dán đường dẫn (vd `~/Music/amusic`,
  `/Volumes/USB/Nhac`), kéo thả thư mục từ Finder vào, hoặc `ctrl+f` để chọn
  bằng Finder; `ctrl+r` về mặc định. Bên trong sẽ có `AM-Lossless`, `AM-Atmos`, `AM-AAC`.
- `ctrl+p` mở **Cài đặt**: FLAC/ALAC, Hi-Res tối đa, tên file, thư mục theo nghệ sĩ,
  lời bài hát, ảnh bìa, thông báo… `←→`/`space` đổi, lưu ngay.
- **Theo dõi nghệ sĩ / playlist:** `ctrl+b` trên một nghệ sĩ (hoặc khi đang mở
  album của họ, hay ở bảng chọn chất lượng của playlist) để theo dõi. amusic tự
  kiểm tra mỗi 6 giờ khi đang mở và báo khi có album/bài mới. `ctrl+g` xem danh
  sách: `enter` mở/tải bản mới, `a` bật **tự tải**, `x` bỏ theo dõi. Mục
  **Gợi ý từ thư viện của bạn** đề xuất những nghệ sĩ bạn có nhiều album nhất
  trên máy — `enter` để theo dõi, `x` để không gợi ý người đó nữa.
- **Google Drive:** `ctrl+p` → bật **Google Drive** và đăng nhập trên trình duyệt.
  amusic chỉ thấy các file/thư mục do chính nó tạo, không đụng phần còn lại của
  Drive.
  - **Tự upload lên Drive khi tải xong**, hoặc upload tay: `ctrl+t` rồi `g` trên một mục.
  - **Upload cả thư viện lên Drive:** đưa nhạc đã có trên máy lên, giữ thư mục
    Nghệ sĩ/Album; bài đã có trên Drive được bỏ qua.
  - **Thư mục trên Drive:** `enter` để xem, `s` chọn nơi lưu, `n` thư mục mới,
    `d` xoá (vào Thùng rác của Drive).
  - Tắt app giữa chừng hay mất đăng nhập Drive thì lần sau amusic upload tiếp.
- `ctrl+o` mở thư mục nhạc · `ctrl+c` thoát.
- **Tắt app giữa chừng không mất hàng đợi:** lần mở sau amusic hỏi tải tiếp
  (`y`) hay bỏ (`n`); bài đã tải xong được bỏ qua.
- Khi có bản mới, góc trên hiện `⬆ vX` — bấm `ctrl+u` để xem **có gì mới**, rồi `u` để cập nhật (app tự mở lại). Sau khi cập nhật, app cho xem lại ghi chú của bản mới một lần. Đang dùng bản mới nhất thì `ctrl+u` cho xem có gì trong bản hiện tại.

Phím trong hàng đợi: `x` huỷ/xoá · `r` thử lại · `o` mở file · `g` upload lên Drive · `c` dọn mục xong.

## Mẹo

- `AMUSIC_KEEP=1 amusic` — thoát mà không tắt wrapper, lần sau mở nhanh hơn.
- `amusic classic` — menu dạng chữ kiểu cũ.
- `amusic version` — xem phiên bản.

## Gặp lỗi?

Chạy `amusic doctor` — app kiểm tra kích hoạt, wrapper, mạng, cài đặt, các lần
tải lỗi gần đây rồi **tự copy báo cáo vào clipboard**; dán gửi cho người hỗ trợ.
Token Apple, mã kích hoạt, mật khẩu, email đều đã được che trong báo cáo.

## Gỡ

```bash
rm -rf ~/Applications/amusic ~/.local/bin/amusic ~/.amusic
```

---

<sub>amusic là dự án độc lập, không liên kết và không được Apple Inc. bảo trợ.
Apple Music là nhãn hiệu của Apple Inc. Gói cài có kèm FFmpeg (LGPL v2.1+) —
xem `amdl/FFMPEG-LICENSE.txt`.</sub>
