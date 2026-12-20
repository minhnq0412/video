#!/bin/zsh
# Chạy lần lượt `clip make` cho các slug truyền vào; clip lỗi được thử lại một lần ở cuối lô.
cd "$(dirname "$0")/.."
LOG=clips/_batch-$(date +%Y-%m-%d).txt
echo "Batch ${#@} clip, bắt đầu $(date '+%d/%m %H:%M')" >> $LOG
failed=()
run() { t0=$(date +%s)
  if .venv/bin/python -m bookvid clip make $1 > clips/$1/make.log 2>&1; then echo "xong $1 ($(( ($(date +%s)-t0)/60 )) phút)" >> $LOG; return 0
  else echo "LỖI $1 (xem clips/$1/make.log)" >> $LOG; return 1; fi; }
for s in "$@"; do run $s || failed+=$s; done
for s in $failed; do echo "chạy lại $s" >> $LOG; run $s; done
echo "kết thúc $(date '+%d/%m %H:%M')" >> $LOG
