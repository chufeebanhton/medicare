# Medicare --- Hướng dẫn cấu hình và chạy Client / Server

Tài liệu này mô tả cách thiết lập môi trường phát triển cho dự án
Medicare theo cấu trúc hai package độc lập:

-   **Client:** TypeScript + HTML + CSS, sử dụng Vite để chạy
    development server và tự cập nhật trình duyệt.
-   **Server:** TypeScript chạy trên Node.js, sử dụng `tsx watch` để tự
    khởi động lại server khi source thay đổi.

Mỗi phần có `package.json`, `tsconfig.json`, dependencies và lệnh chạy
riêng. Không cần `package.json` hoặc `tsconfig.json` ở thư mục gốc để
vận hành hai ứng dụng.

------------------------------------------------------------------------

## 1. Yêu cầu môi trường

Cài đặt trước:

-   Node.js (nên dùng phiên bản LTS còn được hỗ trợ).
-   npm (được cài cùng Node.js).
-   VS Code hoặc editor TypeScript bất kỳ.

Kiểm tra:

``` bash
node -v
npm -v
```

Nếu các lệnh trên trả về phiên bản, môi trường Node.js và npm đã sẵn
sàng.

------------------------------------------------------------------------

## 2. Cấu trúc thư mục

Cấu trúc mục tiêu:

``` text
medicare/
├── client/
│   ├── index.html
│   ├── login.html
│   ├── src/
│   │   ├── main.ts
│   │   ├── login.ts
│   │   ├── vite-env.d.ts
│   │   └── styles/
│   │       ├── variables.css
│   │       ├── base.css
│   │       └── home.css
│   │   └── features/
│   │       └── auth/
│   │           ├── components/
│   │           │   └── calendar.ts
│   │           ├── auth.css
│   │           ├── authElements.ts
│   │           ├── authForm.ts
│   │           ├── authMode.ts
│   │           ├── authValidation.ts
│   │           └── index.ts
│   ├── vite.config.ts
│   ├── dist/                 # Được tạo khi build
│   ├── node_modules/         # Được tạo khi npm install
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── server/
│   ├── src/
│   │   └── main.ts           # Entry point của server
│   ├── dist/                 # Được tạo khi build
│   ├── node_modules/         # Được tạo khi npm install
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── bash                      # File tool tự động
│   └── update_branch.sh      # Đồng bộ main về các branch rồi push lên repo!tránh dùng!
├── README.md
└── SKILL.md
```

`dist/`, `node_modules/` và `package-lock.json` được sinh ra trong quá
trình cài đặt hoặc build. Không cần tự tạo thủ công các thư mục sinh tự
động này.

> Nếu entry point server của dự án không phải `src/main.ts`, hãy sửa
> đường dẫn trong script `watch` và `start` cho khớp với tên file thực
> tế.

------------------------------------------------------------------------

# Phần A --- Client

## 3. Vai trò của Client

Client là ứng dụng chạy trong trình duyệt. Vite được sử dụng để:

-   Cung cấp development server.
-   Theo dõi thay đổi của HTML, CSS và TypeScript.
-   Tự reload trang khi HTML thay đổi.
-   Cập nhật CSS và module TypeScript trong quá trình phát triển.
-   Build các tài nguyên frontend vào thư mục `dist/` khi triển khai.

**Lưu ý:** `tsc --watch` chỉ biên dịch TypeScript. Nó không tự cung cấp
web server và không tự reload trình duyệt. Vì vậy Client dùng Vite làm
công cụ phát triển chính, không cần chạy `tsc --watch` riêng.

## 4. Client/package.json

Tạo file `client/package.json`:

``` json
{
  "name": "medicare-client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "watch": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "typescript": "^5.9.0",
    "vite": "^7.0.0"
  }
}
```

Ý nghĩa các scripts:

  Lệnh                Chức năng
  ------------------- ---------------------------------------------------
  `npm run watch`     Chạy Vite development server và theo dõi thay đổi
  `npm run build`     Kiểm tra TypeScript, sau đó build frontend
  `npm run preview`   Chạy thử bản build production tại máy local

`watch` là tên script do dự án đặt. Vite cũng thường được chạy bằng
script `dev`; ở đây giữ tên `watch` để thống nhất cách chạy theo yêu cầu
của dự án.

## 5. Client/tsconfig.json

Tạo file `client/tsconfig.json`:

``` json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",

    "rootDir": "./src",
    "noEmit": true,

    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,

    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "types": []
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

Giải thích các thiết lập chính:

  -----------------------------------------------------------------------
  Option                              Ý nghĩa
  ----------------------------------- -----------------------------------
  `target: ES2022`                    Dùng các tính năng JavaScript thuộc
                                      chuẩn ES2022

  `module: ESNext`                    Sử dụng cú pháp ES Modules

  `moduleResolution: Bundler`         Phân giải module theo cách phù hợp
                                      với bundler như Vite

  `rootDir`                           Thư mục chứa TypeScript source

  `noEmit: true`                      Không yêu cầu TypeScript tự xuất
                                      file JavaScript

  `strict: true`                      Bật các kiểm tra TypeScript nghiêm
                                      ngặt

  `lib`                               Cung cấp kiểu dữ liệu JavaScript và
                                      API trình duyệt

  `types: []`                         Không tự động nạp các package
                                      `@types` vào phạm vi global
  -----------------------------------------------------------------------

Vite xử lý và bundle TypeScript khi chạy hoặc build. `tsc --noEmit`
trong lệnh build chỉ thực hiện kiểm tra kiểu, không tạo JavaScript.

## 6. HTML entry point

Vite mặc định tìm `index.html` tại thư mục gốc của Client, không phải
trong `src/`.

Tạo `client/index.html`:

``` html
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Medicare</title>
</head>
<body>
    <div id="app"></div>

    <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

Ví dụ `client/src/main.ts`:

``` typescript
import "./styles/variables.css";
import "./styles/base.css";
import "./styles/home.css";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
    app.textContent = "Medicare Application";
}
```

Ví dụ `client/src/styles/base.css`:

``` css
body {
    font-family: Arial, sans-serif;
}
```

Quy ước tổ chức CSS chi tiết được mô tả trong
[`client/CSS_ARCHITECTURE.md`](client/CSS_ARCHITECTURE.md).

Có thể tổ chức source thành nhiều thư mục và module tùy theo cấu trúc
frontend thực tế. Đường dẫn import phải trỏ đúng đến file tương ứng.

Với ứng dụng có nhiều trang HTML, đặt từng file như `login.html` ở thư
mục gốc của `client/` và thêm các trang đó vào `build.rollupOptions.input`
trong `client/vite.config.ts`. Script TypeScript riêng của trang nên nằm
trong `client/src/` và được tham chiếu trực tiếp từ HTML tương ứng.

## 7. Cài đặt và chạy Client

Mở terminal tại thư mục dự án:

``` bash
cd client
npm install
```

Khởi động development server:

``` bash
npm run watch
```

Vite sẽ in địa chỉ local trong terminal, thường mặc định là:

``` text
http://localhost:5173
```

Mở địa chỉ đó bằng trình duyệt.

Trong lúc Vite đang chạy:

-   Sửa `index.html`: trình duyệt tự reload.
-   Sửa CSS: Vite cập nhật style.
-   Sửa TypeScript: Vite xử lý module thay đổi và cập nhật ứng dụng.

**Không mở trực tiếp `client/dist/index.html` trong lúc phát triển.**
Hãy truy cập URL do Vite cung cấp. `dist/` là đầu ra dành cho bản build.

## 8. Build và preview Client

Khi cần kiểm tra bản production:

``` bash
cd client
npm run build
```

Vite tạo đầu ra trong:

``` text
client/dist/
```

Chạy thử bản build:

``` bash
npm run preview
```

Preview chỉ phục vụ việc kiểm tra bản build local; đây không phải
production server thay thế cho hệ thống triển khai thực tế.

## 9. Xử lý lỗi quyền truy cập Vite trên macOS

### 9.1. Dấu hiệu

Nếu terminal xuất hiện lỗi tương tự:

``` text
[vite] (client) error while updating dependencies:
Error: EACCES: permission denied, mkdir
'.../client/node_modules/.vite/deps_temp_...'
```

Điều này có nghĩa là tiến trình Vite không có quyền tạo hoặc ghi thư mục
cache bên trong:

``` text
client/node_modules/.vite/
```

Một nguyên nhân thường gặp là một số file hoặc thư mục trong
`node_modules` được tạo bởi user khác, chẳng hạn do trước đó chạy lệnh
npm bằng `sudo`.

### 9.2. Kiểm tra quyền hiện tại

Đảm bảo terminal đang ở thư mục `client`:

``` bash
cd client
ls -ld node_modules
ls -ld node_modules/.vite
```

Nếu `.vite` chưa tồn tại, lệnh thứ hai có thể báo không tìm thấy thư
mục; điều đó không sao. Quan trọng là kiểm tra owner và quyền của
`node_modules`.

### 9.3. Sửa quyền sở hữu khi cần

Trên macOS, nếu `node_modules` đang thuộc về `root` hoặc user khác, có
thể chuyển quyền sở hữu về user hiện tại:

``` bash
sudo chown -R "$(whoami)":staff node_modules
```

Sau đó cấp quyền đọc, ghi và truy cập cho owner:

``` bash
chmod -R u+rwX node_modules
```

Các lệnh này chỉ nên chạy trong thư mục `client` và chỉ khi đã xác định
quyền sở hữu/quyền truy cập đang sai.

### 9.4. Xóa cache Vite và chạy lại

``` bash
rm -rf node_modules/.vite
npm run watch
```

Vite sẽ tạo lại cache khi khởi động.

### 9.5. Nếu vẫn gặp lỗi

Kiểm tra lại:

``` bash
ls -ld node_modules node_modules/.vite
npm ls vite
```

Nếu quyền của `node_modules` vẫn không đúng, kiểm tra user sở hữu thư
mục và sửa đúng thư mục bị lỗi trước khi cài lại dependencies.

### 9.6. Lưu ý bảo mật và thói quen sử dụng

-   Không chạy `sudo npm run watch`.
-   Không chạy `sudo npm install` trong Client.
-   Không cấp quyền ghi rộng cho mọi user bằng `chmod -R 777`.
-   Chỉ sửa quyền trong `client/node_modules` khi có lỗi permission;
    không áp dụng đệ quy lên toàn bộ thư mục dự án nếu chưa rõ nguyên
    nhân.

Nếu cần cài lại dependencies sau khi đã xử lý quyền:

``` bash
cd client
rm -rf node_modules
npm install
npm run watch
```

Chỉ xóa `node_modules` khi cần cài lại; không xóa `package-lock.json`
một cách tùy tiện vì file lock giúp giữ phiên bản dependencies nhất
quán.


## 10. Xử lý lỗi quyền truy cập Vite trên Windows

Windows quản lý quyền truy cập khác macOS. Vì vậy **không sử dụng**
`sudo`, `chown` hoặc `chmod` trong PowerShell/CMD để sửa quyền thư mục.

### 10.1. Dấu hiệu

Lỗi có thể xuất hiện dưới dạng:

```text
[vite] (client) error while updating dependencies:
Error: EACCES: permission denied, mkdir
'...\\client\\node_modules\\.vite\\deps_temp_...'
```

Vite không thể tạo hoặc ghi cache trong `client/node_modules/.vite`.

### 10.2. Đóng tiến trình đang sử dụng thư mục

1. Dừng Vite bằng `Ctrl + C` trong terminal.
2. Đóng các terminal khác đang chạy Vite hoặc npm trong cùng package.
3. Nếu vẫn bị khóa file, đóng VS Code rồi mở lại dự án.

Windows có thể không cho sửa hoặc xóa file nếu một tiến trình khác đang
sử dụng chúng.

### 10.3. Kiểm tra quyền bằng giao diện Windows

1. Mở File Explorer và đi đến `medicare/client`.
2. Nhấp chuột phải vào `node_modules` → **Properties → Security**.
3. Chọn tài khoản Windows đang sử dụng.
4. Kiểm tra tài khoản có quyền **Modify**, **Read** và **Write** hay không.
5. Nếu thiếu quyền, chọn **Edit** để cấp quyền phù hợp cho tài khoản của
   mình. Nếu cần áp dụng cho thư mục con và file bên trong, kiểm tra
   quyền kế thừa trong phần **Advanced**.

Chỉ thay đổi quyền trên `client/node_modules` hoặc thư mục dự án do mình
quản lý. Không cấp quyền rộng cho `Everyone` và không thay đổi quyền
của toàn bộ ổ đĩa.

### 10.4. Sửa quyền bằng PowerShell

Nếu tài khoản hiện tại được phép quản lý thư mục dự án, mở PowerShell
tại `medicare/client` và chạy:

```powershell
icacls .\node_modules /grant "$($env:USERNAME):(OI)(CI)M" /T
```

Ý nghĩa:

- `icacls`: công cụ Windows để xem và thay đổi quyền truy cập ACL.
- `USERNAME`: tài khoản Windows hiện tại.
- `(OI)`: quyền được kế thừa bởi các file bên trong.
- `(CI)`: quyền được kế thừa bởi các thư mục con.
- `M`: quyền Modify.
- `/T`: áp dụng đệ quy cho nội dung bên trong `node_modules`.

Lệnh này cấp quyền Modify cho user hiện tại trên `node_modules` và nội
dung của nó. Nếu Windows báo **Access is denied**, tài khoản hiện tại
không có quyền thay đổi ACL ở vị trí đó. Hãy kiểm tra owner/quyền trong
tab Security hoặc nhờ quản trị viên thiết bị hỗ trợ. Chỉ mở PowerShell
bằng **Run as administrator** khi thật sự có quyền quản trị và đã xác
định đúng thư mục cần sửa; không chạy npm hoặc Vite bằng quyền
Administrator như một cách khắc phục thường xuyên.

### 10.5. Xóa cache Vite

Sau khi đã dừng tiến trình Vite, chạy trong PowerShell tại `client`:

```powershell
if (Test-Path .\node_modules\.vite) {
    Remove-Item -Recurse -Force .\node_modules\.vite
}
```

Sau đó khởi động lại:

```powershell
npm run watch
```

Vite sẽ tạo lại cache khi cần.

### 10.6. Nếu vẫn gặp lỗi

Kiểm tra package:

```powershell
npm ls vite
```

Nếu `node_modules` bị hỏng hoặc quyền của các file bên trong không thể
sửa riêng, có thể cài lại dependencies:

```powershell
# Đảm bảo đã dừng Vite trước khi chạy
Remove-Item -Recurse -Force .\node_modules
npm install
npm run watch
```

Giữ lại `package-lock.json` để npm cài đúng các phiên bản dependencies
đã được khóa.

Nếu lỗi vẫn còn:

- Kiểm tra Windows Security hoặc phần mềm antivirus có đang chặn
  `node.exe` ghi vào thư mục dự án hay không.
- Nếu bật **Controlled folder access** trong Windows Security, kiểm tra
  lịch sử chặn và chỉ cho phép ứng dụng đáng tin cậy như Node.js khi cần.
- Không tắt toàn bộ antivirus hoặc các tính năng bảo vệ của Windows chỉ
  để chạy Vite.
- Nếu dự án nằm trong thư mục được đồng bộ hoặc quản lý bởi tổ chức,
  thử đặt dự án trong thư mục người dùng có quyền ghi, ví dụ
  `C:\\Users\\<username>\\Projects\\medicare`.

### 10.7. Lưu ý trên Windows

- Không dùng `sudo`, `chown` hoặc `chmod`; đó không phải cách quản lý
  quyền ACL thông thường trên Windows.
- Không chạy `npm install` hoặc `npm run watch` bằng Administrator
  thường xuyên.
- Không cấp quyền `Everyone: Full Control` hoặc quyền ghi cho mọi user.
- Không xóa `package-lock.json` khi chỉ cần sửa quyền hoặc làm mới
  `node_modules`.
- Chỉ sửa quyền ở đúng package `client` khi lỗi phát sinh tại
  `client/node_modules/.vite`.


------------------------------------------------------------------------

# Phần B --- Server

## 11. Vai trò của Server

Server là ứng dụng chạy trên Node.js, được biên dịch từ TypeScript.

Các công cụ sử dụng:

-   `typescript`: kiểm tra kiểu và biên dịch TypeScript.
-   `tsx`: chạy trực tiếp file TypeScript trong môi trường Node.js.
-   `tsx watch`: theo dõi source và tự khởi động lại server khi file
    thay đổi.
-   `@types/node`: cung cấp kiểu dữ liệu cho API Node.js.

Khác với Client, Server không cần Vite. Nếu cần Vite cho việc testing, Tester có thể tự cài Vite và config ngay tại nhánh của mình!

## 12. Server/package.json

Tạo file `server/package.json`:

``` json
{
  "name": "medicare-server",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/main.js",
    "watch": "tsx watch src/main.ts"
  },
  "dependencies": {},
  "devDependencies": {
    "@types/node": "^22.0.0",
    "tsx": "^4.20.0",
    "typescript": "^5.9.0"
  }
}
```

Ý nghĩa các scripts:

  Lệnh              Chức năng
  ----------------- ---------------------------------------------------
  `npm run build`   Biên dịch TypeScript từ `src/` sang `dist/`
  `npm run start`   Chạy JavaScript đã build bằng Node.js
  `npm run watch`   Chạy TypeScript và tự restart khi source thay đổi

`start` giả định sau khi build sẽ có file `dist/main.js`, tương ứng với
`src/main.ts`.

## 13. Server/tsconfig.json

Tạo file `server/tsconfig.json`:

``` json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",

    "rootDir": "./src",
    "outDir": "./dist",

    "strict": true,
    "noEmitOnError": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "esModuleInterop": true,

    "lib": ["ES2022"],
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

Giải thích các thiết lập chính:

  -----------------------------------------------------------------------
  Option                              Ý nghĩa
  ----------------------------------- -----------------------------------
  `target: ES2022`                    Biên dịch theo chuẩn JavaScript
                                      ES2022

  `module: NodeNext`                  Tuân theo cơ chế ES
                                      Modules/CommonJS của Node.js

  `moduleResolution: NodeNext`        Phân giải module theo quy tắc
                                      Node.js

  `rootDir`                           Thư mục chứa source TypeScript

  `outDir`                            Thư mục nhận JavaScript sau biên
                                      dịch

  `strict`                            Bật kiểm tra kiểu nghiêm ngặt

  `noEmitOnError`                     Không xuất output nếu có lỗi
                                      TypeScript

  `types: ["node"]`                   Nạp kiểu dữ liệu Node.js
  -----------------------------------------------------------------------

Vì Server dùng `NodeNext` và `package.json` có `"type": "module"`, hãy
sử dụng ES Modules nhất quán.

Ví dụ import module nội bộ:

``` typescript
import { example } from "./example.js";
```

Khi dùng TypeScript với NodeNext, phần mở rộng `.js` trong import là
cách viết phù hợp cho JavaScript đầu ra, dù file source thực tế là
`.ts`.

## 14. Cài đặt và chạy Server

Mở terminal tại thư mục dự án:

``` bash
cd server
npm install
```

Chạy chế độ watch:

``` bash
npm run watch
```

Với script `tsx watch src/main.ts`, khi source thay đổi, `tsx` sẽ chạy
lại entry point.

Khi muốn build:

``` bash
npm run build
```

Sau đó chạy bản JavaScript đã biên dịch:

``` bash
npm start
```

Đảm bảo entry point `src/main.ts` tồn tại và ứng dụng khởi tạo server
đúng cách.

## 15. Xử lý lỗi `tsx: command not found`

Nếu chạy:

``` bash
npm run watch
```

và gặp:

``` text
sh: tsx: command not found
```

nguyên nhân thường là dependencies của Server chưa được cài hoặc package
`tsx` chưa nằm trong `server/node_modules`.

Đứng tại thư mục `server`, chạy:

``` bash
npm install
```

Nếu `tsx` chưa được khai báo trong `devDependencies`, cài riêng:

``` bash
npm install -D tsx
```

Kiểm tra:

``` bash
npm ls tsx
```

Sau đó chạy lại:

``` bash
npm run watch
```

Không cần cài `tsx` global. Cài local trong package Server giúp mỗi dự
án quản lý phiên bản công cụ riêng.

------------------------------------------------------------------------

# Phần C --- Quy trình làm việc hằng ngày

## 16. Chạy Client và Server đồng thời

Mở hai terminal riêng.

**Terminal 1 --- Client:**

``` bash
cd medicare/client
npm run watch
```

Mở URL Vite hiển thị, mặc định thường là `http://localhost:5173`.

**Terminal 2 --- Server:**

``` bash
cd medicare/server
npm run watch
```

Server sẽ chạy theo cấu hình trong source. Nếu ứng dụng có cấu hình
port, hãy xem log khởi động của Server để biết địa chỉ chính xác.

## 17. Bảng tổng hợp lệnh

  Công việc                      Thư mục     Lệnh
  ------------------------------ ----------- -------------------
  Cài dependencies Client        `client/`   `npm install`
  Chạy Client watch              `client/`   `npm run watch`
  Build Client                   `client/`   `npm run build`
  Preview Client                 `client/`   `npm run preview`
  Cài dependencies Server        `server/`   `npm install`
  Chạy Server watch              `server/`   `npm run watch`
  Build Server                   `server/`   `npm run build`
  Chạy Server production build   `server/`   `npm start`

## 18. Nguyên tắc quản lý hai package

1.  Cài thư viện frontend trong `client/`, không cài nhầm vào `server/`.
2.  Cài thư viện backend trong `server/`, không cài nhầm vào `client/`.
3.  Mỗi package giữ `package.json`, `package-lock.json` và
    `tsconfig.json` riêng.
4.  Không dùng `sudo` để chạy npm scripts hoặc cài dependencies.
5.  Client dùng Vite cho development server và build frontend.
6.  Server dùng TypeScript để biên dịch và `tsx watch` để phát triển.
7.  Giữ `dist/` là output được sinh tự động, không chỉnh sửa JavaScript
    trong đó thay cho source TypeScript.

Với cách tổ chức này, Client và Server có thể cài đặt, chạy, build và
quản lý dependencies độc lập.
