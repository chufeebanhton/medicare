# MEDICARE --- HƯỚNG DẪN VÀO DỰ ÁN VÀ CODE

Repository: https://github.com/chufeebanhton/medicare

Tài liệu này dành cho thành viên mới, kể cả người chưa quen Git. Chỉ cần
làm theo từng bước để tải dự án về máy và chuyển sang đúng nhánh của
mình.

## 1. Mỗi người có một nhánh riêng

  Thành viên   Nhánh cần làm việc
  ------------ --------------------
  Tuấn         `dev-tuan`
  Vỹ           `dev-vy`
  Nguyên       `dev-nguyen`
  Khoa         `dev-khoa`
  Ly           `dev-ly`
  Lộc          `dev-loc`

Mỗi người chỉ code và lưu thay đổi trên nhánh được phân công. Không code
trực tiếp trên `main` và không chuyển sang nhánh của người khác nếu chưa
trao đổi.

## 2. Trước khi bắt đầu

### Bước 1 --- Cài Git

Kiểm tra máy đã có Git chưa:

``` bash
git --version
```

Nếu terminal hiện phiên bản Git thì đã sẵn sàng.

-   Windows: cài **Git for Windows** tại
    https://git-scm.com/download/win. Có thể dùng Git Bash hoặc terminal
    trong VS Code.
-   macOS: mở Terminal và chạy `xcode-select --install` nếu máy yêu cầu
    cài công cụ dòng lệnh.

### Bước 2 --- Được thêm vào dự án

Chủ repository sẽ mời từng thành viên vào GitHub repository:

https://github.com/chufeebanhton/medicare

Mỗi người cần: 1. Đăng nhập GitHub bằng tài khoản của mình. 2. Mở lời
mời cộng tác (invitation) từ GitHub. 3. Nhấn **Accept invitation**.

Nếu chưa được mời hoặc chưa chấp nhận lời mời, bạn có thể không push
code lên dự án được. Hãy báo chủ repository để được cấp quyền.

## 3. Tải dự án về máy (chỉ làm một lần)

### Bước 1 --- Mở Terminal

Chọn nơi bạn muốn lưu dự án. Ví dụ:

``` bash
cd Desktop
```

Trên Windows, có thể mở PowerShell tại thư mục muốn lưu dự án.

### Bước 2 --- Clone dự án

Chạy lệnh:

``` bash
git clone https://github.com/chufeebanhton/medicare.git
```

Git sẽ tải source code về máy và tạo thư mục `medicare`.

### Bước 3 --- Đi vào thư mục dự án

``` bash
cd medicare
```

### Bước 4 --- Mở dự án bằng VS Code

``` bash
code .
```

Nếu lệnh `code .` không hoạt động, mở VS Code → **File → Open Folder** →
chọn thư mục `medicare`.

## 4. Chuyển sang đúng nhánh của mình

Đây là bước quan trọng nhất. Mỗi người chỉ chạy **một lệnh tương ứng với
tên mình**.

  Thành viên   Lệnh cần chạy
  ------------ ----------------------------------------
  Bạn          `git switch --track origin/dev-tuan`
  Vỹ           `git switch --track origin/dev-vy`
  Nguyên       `git switch --track origin/dev-nguyen`
  Khoa         `git switch --track origin/dev-khoa`
  Ly           `git switch --track origin/dev-ly`
  Lộc          `git switch --track origin/dev-loc`

Ví dụ, Vỹ chạy:

``` bash
git switch --track origin/dev-vy
```

Sau đó kiểm tra mình đã ở đúng nhánh chưa:

``` bash
git branch --show-current
```

Nếu là Vỹ, kết quả phải là:

``` text
dev-vy
```

Khi đã chuyển nhánh thành công, bạn có thể bắt đầu code.

> Nếu Git báo không tìm thấy `origin/dev-...`, có nghĩa nhánh đó chưa
> được tạo hoặc chưa được đẩy lên GitHub. Hãy báo chủ repository để tạo
> nhánh; không tự chuyển sang `main` để code.

## 5. Cài thư viện để chạy dự án

Sau khi đã vào đúng nhánh, cài thư viện cho Client và Server. Chỉ cần
làm lần đầu sau khi clone.

**Cài Client:**

``` bash
cd client
npm install
```

**Cài Server:**

``` bash
cd ../server
npm install
```

Sau đó quay lại thư mục gốc:

``` bash
cd ..
```

Nếu máy chưa có Node.js và npm, cài Node.js bản LTS tại
https://nodejs.org/ trước khi chạy `npm install`.

## 6. Mỗi lần mở dự án để tiếp tục code

Sau lần clone đầu tiên, những lần sau không cần clone lại.

1.  Mở terminal tại thư mục `medicare`.
2.  Chuyển về nhánh của mình.
3.  Mở VS Code và bắt đầu code.

Ví dụ Vỹ:

``` bash
cd medicare
git switch dev-vy
code .
```

Kiểm tra nhánh trước khi sửa code:

``` bash
git branch --show-current
```

## 7. Lưu code và đẩy lên GitHub

Khi muốn lưu phần code đã làm lên nhánh cá nhân, ví dụ Vỹ:

``` bash
git status
git add .
git commit -m "update: describe your changes"
git push origin dev-vy
```

Thay `dev-vy` bằng nhánh của mình.

-   `git status`: xem những file đã thay đổi.
-   `git add .`: chọn các thay đổi để chuẩn bị lưu.
-   `git commit`: lưu một mốc code ở máy.
-   `git push`: đẩy commit lên nhánh của mình trên GitHub.

Không đưa file bí mật như mật khẩu, API key hoặc file `.env` lên GitHub.
Không đưa thư mục `node_modules` lên GitHub.

## 8. Nếu gặp lỗi

**Lỗi: `git: command not found` hoặc `'git' is not recognized`**

Máy chưa cài Git hoặc terminal chưa nhận Git. Cài Git, sau đó mở
terminal mới.

**Lỗi: `Repository not found` hoặc không có quyền truy cập**

Kiểm tra lại URL repository, tài khoản GitHub và lời mời cộng tác.

**Lỗi: `fatal: invalid reference` hoặc không tìm thấy nhánh**

Nhánh cá nhân có thể chưa được tạo trên GitHub. Báo chủ repository.

**Lỗi khi push: `Permission denied` hoặc `403`**

Bạn chưa có quyền ghi hoặc chưa đăng nhập đúng tài khoản GitHub. Báo chủ
repository để kiểm tra quyền.

------------------------------------------------------------------------

## Nhắc lại: thành viên chỉ cần nhớ 3 việc

1.  Clone dự án về máy **một lần**.
2.  Chuyển sang **đúng nhánh của mình** trước khi code.
3.  Khi làm xong, commit và push lên **nhánh của mình**.

**Repository:** https://github.com/chufeebanhton/medicare
