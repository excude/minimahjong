#!/data/data/com.termux/files/usr/bin/bash
# 미니마작 GitHub Pages 원클릭 커밋 (Termux)
# 사용법: 이 폴더에서  bash commit.sh
# 처음 한 번만: pkg install git -y && git config --global user.name "이름" && git config --global user.email "메일"
set -e
cd "$(dirname "$0")"
if [ ! -d .git ]; then
  git init
  git branch -M main
  echo "원격 저장소 주소를 입력하세요 (예: https://github.com/아이디/mini-mahjong.git)"
  read -r REMOTE
  git remote add origin "$REMOTE"
fi
git add index.html .nojekyll README.md commit.sh
MSG="미니마작 업데이트 $(date '+%Y-%m-%d %H:%M')"
git commit -m "$MSG" || echo "변경 사항이 없어요."
git push -u origin main
echo "완료! GitHub 저장소 Settings > Pages > Branch: main / (root) 로 설정하면 공개됩니다."
