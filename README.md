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
- **Chọn nhiều album/bài cùng lúc:** bấm `↓` để vào danh sách kết quả (cả danh
  sách album của nghệ sĩ), rồi `space` để chọn/bỏ từng mục, `ctrl+a` chọn tất cả,
  `esc` bỏ chọn. `enter` chọn chất lượng một lần, mỗi mục thành một lượt tải.
  Gõ chữ bất kỳ là quay lại ô tìm kiếm.
- Dán **link** Apple Music (bài / album / playlist / nghệ sĩ) rồi `enter`.
- `ctrl+t` xem **hàng đợi** — vừa tải vừa tìm thêm bài khác được.
- `ctrl+s` đổi **nơi lưu nhạc**: gõ/dán đường dẫn (vd `~/Music/amusic`,
  `/Volumes/USB/Nhac`), kéo thả thư mục từ Finder vào, hoặc `ctrl+f` để chọn
  bằng Finder; `ctrl+r` về mặc định. Bên trong sẽ có `AM-Lossless`, `AM-Atmos`, `AM-AAC`.
- `ctrl+o` mở thư mục nhạc · `ctrl+c` thoát.

Phím trong hàng đợi: `x` huỷ/xoá · `r` thử lại · `o` mở file · `c` dọn mục xong.

## Mẹo

- `AMUSIC_KEEP=1 amusic` — thoát mà không tắt wrapper, lần sau mở nhanh hơn.
- `amusic classic` — menu dạng chữ kiểu cũ.

## Gỡ

```bash
rm -rf ~/Applications/amusic ~/.local/bin/amusic ~/.amusic
```

---

<sub>amusic là dự án độc lập, không liên kết và không được Apple Inc. bảo trợ.
Apple Music là nhãn hiệu của Apple Inc. Gói cài có kèm FFmpeg (LGPL v2.1+) —
xem `amdl/FFMPEG-LICENSE.txt`.</sub>
