#!/bin/zsh
# install.sh — cài amusic cho người dùng cuối (macOS Apple Silicon).
#
#   /bin/zsh -c "$(curl -fsSL https://raw.githubusercontent.com/malcohelper/amusic-release/main/install.sh)"
#
# Script tải bản release mới nhất về ~/Applications/amusic, tạo lệnh `amusic`,
# rồi mở giao diện để bạn nhập token kích hoạt.
set -e

REPO="malcohelper/amusic-release"
DEST="${AMUSIC_HOME:-$HOME/Applications/amusic}"
BINDIR="$HOME/.local/bin"

c_b=$'\e[1m'; c_d=$'\e[2m'; c_g=$'\e[32m'; c_r=$'\e[31m'; c_0=$'\e[0m'
say()  { print -r -- "${c_b}amusic${c_0} $*"; }
die()  { print -r -- "${c_r}✗${c_0} $*" >&2; exit 1; }

[[ "$(uname)" == "Darwin" ]] || die "chỉ hỗ trợ macOS."
[[ "$(uname -m)" == "arm64" ]] || print -r -- "${c_d}(cảnh báo: chưa thử trên Intel)${c_0}"

say "tải bản mới nhất từ $REPO…"
mkdir -p "$DEST"
# Tải mọi asset .tar.gz của release mới nhất rồi giải nén vào $DEST.
api="https://api.github.com/repos/$REPO/releases/latest"
urls=$(curl -fsSL "$api" | grep -oE 'https://[^"]*\.(tgz|tar\.gz)' || true)
[[ -n "$urls" ]] || die "không tìm thấy asset release. Kiểm tra: https://github.com/$REPO/releases"
# Giữ data.img đã đăng nhập (ext4 hợp lệ) khi cài lại/cập nhật.
# Đĩa hỏng/trống (toàn số 0 ở bản cũ) sẽ được thay bằng đĩa mới trong gói.
DATA="$DEST/wrapper-lite-mac/qemu/data.img"; keep=""
if [[ -f "$DATA" && "$(od -An -tx1 -j1080 -N2 "$DATA" | tr -d ' \n')" == "53ef" ]]; then
  keep="$DEST/.data.img.keep"; mv -f "$DATA" "$keep"
fi
for u in ${(f)urls}; do
  say "  ↓ ${u:t}"
  curl -fL# "$u" | tar -xzf - -C "$DEST"
done
[[ -n "$keep" ]] && mv -f "$keep" "$DATA"

# Seed config.yaml từ template nếu chưa có
[[ -f "$DEST/amdl/config.yaml" ]] || cp "$DEST/amdl/config.yaml.example" "$DEST/amdl/config.yaml" 2>/dev/null || true

# Lệnh amusic
mkdir -p "$BINDIR"
ln -sf "$DEST/amusic" "$BINDIR/amusic"
chmod +x "$DEST/amusic" "$DEST/bin/amusic-tui" "$DEST/amdl/amdl" "$DEST/wrapper-lite-mac/wrapper-lite-qemu" 2>/dev/null || true
# Gỡ cờ quarantine để chạy được không cần mở Gatekeeper từng file
xattr -dr com.apple.quarantine "$DEST" 2>/dev/null || true

say "${c_g}cài xong${c_0} → $DEST"
case ":$PATH:" in
  *":$BINDIR:"*) ;;
  *) print -r -- "${c_d}Thêm vào PATH:${c_0} echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.zshrc && source ~/.zshrc" ;;
esac
print -r -- "Chạy ${c_b}amusic${c_0} để nhập token kích hoạt và bắt đầu."
