# 미니마작

웹 기반 3D 미니마작 게임. 100스테이지, 각 스테이지 전원 40점으로 시작해 상대 한 명을 파산시키면 다음 스테이지로 진행합니다. 진행 상황은 브라우저 localStorage에 저장됩니다.

## GitHub Pages 배포
1. 이 폴더의 파일들을 GitHub 저장소에 올립니다.
2. 저장소 Settings → Pages → Branch: `main`, 폴더: `/ (root)` 선택.
3. `https://아이디.github.io/저장소이름/` 에서 실행됩니다.

## Termux 원클릭 커밋
```bash
pkg install git -y   # 처음 한 번만
bash commit.sh
```
