# Pickleball Tournier

Bộ trình chiếu và quản lý cho giải pickleball của CLB Pickleball Vietnam-Berlin: trình chiếu bảng xếp hạng và kết quả trên màn hình lớn, trang cá nhân cho người chơi trên điện thoại và các trang quản trị để nhập dữ liệu.

Tất cả chạy **không cần Internet** (phông chữ, hình ảnh và thư viện đều nằm trong thư mục `src`) và mọi đường dẫn đều là đường dẫn tương đối.

## Các trang

| Trang | Dùng cho |
|---|---|
| `src/turnier-paare.html` | Trình chiếu nội dung đôi (bảng xếp hạng, kết quả, vòng loại trực tiếp) |
| `src/turnier-einzel.html` | Trình chiếu nội dung đơn |
| `src/meinspiel.php` | Trang cá nhân: tìm người chơi, xem cặp đôi, bảng đấu, trận sắp tới và kết quả; tự sửa thông tin hoặc đăng ký người mới |
| `src/admin/` | Quản trị: người chơi, cặp đôi, bảng/vòng đấu, trận đấu và kết quả |

Trình chiếu tự tải lại khi dữ liệu được lưu (qua `stand.php`). Phím tắt: ← → chuyển slide, nhấp chuột tạm dừng, `F` toàn màn hình, `P` tự chạy. Ngôn ngữ: `?lang=vn` (mặc định) hoặc `?lang=de`.

## Khởi động

Cần PHP 8.1 trở lên (khuyên dùng 8.4, có `mbstring`, `intl`).

```bash
cd src
php -S 0.0.0.0:8000
```

- Trình chiếu: `http://<máy-chủ>:8000/turnier-paare.html`
- Trang cá nhân: `http://<máy-chủ>:8000/meinspiel.php`
- Quản trị: `http://localhost:8000/admin/`

`0.0.0.0` cho phép điện thoại trong cùng mạng mở `meinspiel.php`. Nếu chỉ dùng trên một máy thì `localhost:8000` là đủ.

## Cấu trúc thư mục

```
src/
├─ data/                 Dữ liệu giải đấu (tệp JavaScript)
│  ├─ turnier.js         Cài đặt chung
│  ├─ spieler.js         Người chơi
│  ├─ paare.js           Cặp đôi cố định
│  ├─ gruppen.js         Bảng đấu và vòng loại trực tiếp (thứ tự = thứ tự slide)
│  ├─ spiele.js          Trận đấu, sân, giờ, kết quả (0:0 = chưa đấu)
│  ├─ courts.js          Sân
│  ├─ spieler-change/    Yêu cầu sửa thông tin từ meinspiel.php (chờ duyệt)
│  └─ spieler-neu/       Đăng ký người mới từ meinspiel.php (chờ duyệt)
├─ admin/                Trang quản trị (spieler, paare, gruppen, spiele)
│  └─ spieler-configs.js Danh sách nhóm tuổi và trình độ
├─ lib/                  Hàm PHP dùng chung
├─ assets/               Hình ảnh, logo, phông chữ
├─ praesentation.js/.css Trình chiếu
├─ meinspiel.php/.js     Trang cá nhân
├─ spieler-aenderung.php Nhận yêu cầu sửa và đăng ký từ meinspiel.php
└─ stand.php             Báo cho trình chiếu biết dữ liệu đã thay đổi
```

Trước mỗi lần lưu, trang quản trị sao lưu tệp cũ thành `*.bak` (không đưa vào Git).

## Cài đặt quan trọng trong `data/turnier.js`

| Khóa | Ý nghĩa |
|---|---|
| `titel`, `veranstalter`, `ort`, `datum` | Tên giải, ban tổ chức, địa điểm, ngày |
| `aenderungenBis` | Ngày cuối (JJJJ-MM-TT) người chơi còn được tự sửa thông tin và đăng ký mới |
| `facebook` | Trang Facebook, hiện thành mã QR ở slide cuối |
| `logo`, `hintergrund` | Logo và ảnh nền |
| `autoplay` | Thời gian mỗi slide; `sekundenProSpiel`, `endeZeilen`, `endePause` cho danh sách kết quả chạy |
| `neuLaden` | Trình chiếu tự tải lại khi dữ liệu thay đổi (`false` = tắt) |

## Người chơi tự sửa thông tin và đăng ký

Trên `meinspiel.php`, đến hết ngày `aenderungenBis`:

- Nút bút cạnh tên mở cửa sổ sửa **tên, mô tả, nhóm tuổi, trình độ**. Thay đổi được lưu thành bản nháp trong `data/spieler-change/<id>.js`, **không** sửa `spieler.js`.
- Người đã được xếp cặp, bảng hoặc trận chỉ được sửa cách viết tên (dấu, chữ hoa/thường), vì mã người chơi (ID) phải giữ nguyên.
- Nếu không tìm thấy tên, có thể **đăng ký người mới**; đăng ký nằm trong `data/spieler-neu/<id>.js` và vẫn sửa hoặc xóa được.
- Cặp đôi, bảng đấu và trận đấu chỉ do ban tổ chức sắp xếp.

Trong `admin/spieler.php`, bản nháp hiện ngay dưới người chơi tương ứng và đăng ký mới nằm cuối danh sách, mỗi mục có **Übernehmen** (áp dụng vào `spieler.js`, xóa tệp nháp) và **Löschen** (bỏ).

## Bảo vệ thư mục `/admin` bằng tên đăng nhập và mật khẩu

Mặc định các trang quản trị **chỉ mở được trên chính máy chủ** (`NUR_LOKAL = true` trong `src/admin/admin-lib.php`). Muốn quản trị từ máy khác trong mạng, hãy bật đăng nhập trước rồi mới đặt `NUR_LOKAL = false`.

> Máy chủ thử nghiệm `php -S` **không** hỗ trợ `.htaccess`. Khi cần mật khẩu, hãy dùng Apache (ví dụ XAMPP) hoặc Nginx như dưới đây.

### Apache (XAMPP, hosting thông thường)

1. Tạo tệp mật khẩu **bên ngoài** thư mục web, ví dụ:

   ```bash
   htpasswd -c /duong/dan/an/.htpasswd admin
   ```

   (Trên XAMPP Windows: `C:\xampp\apache\bin\htpasswd.exe -c C:\xampp\passwords\.htpasswd admin`.) Lệnh sẽ hỏi mật khẩu; thêm người dùng khác thì bỏ `-c`.

2. Tạo tệp `src/admin/.htaccess`:

   ```apache
   AuthType Basic
   AuthName "Quan tri giai Pickleball"
   AuthUserFile "/duong/dan/an/.htpasswd"
   Require valid-user
   ```

3. Trong cấu hình Apache, thư mục phải cho phép `.htaccess` (`AllowOverride AuthConfig` hoặc `All`).

4. Mở `src/admin/admin-lib.php` và đặt `const NUR_LOKAL = false;`.

### Nginx

```nginx
location /admin/ {
    auth_basic           "Quan tri giai Pickleball";
    auth_basic_user_file /duong/dan/an/.htpasswd;
    # … cấu hình PHP (fastcgi_pass …) như các thư mục khác
}
```

Tệp `.htpasswd` tạo bằng `htpasswd` như trên (gói `apache2-utils`). Sau đó cũng đặt `NUR_LOKAL = false`.

### Lưu ý

- Chỉ bảo vệ thư mục `admin/`. `meinspiel.php`, `spieler-aenderung.php` và `stand.php` phải để mở cho người chơi và trình chiếu.
- Đăng nhập Basic gửi mật khẩu dưới dạng gần như văn bản thường; trên mạng công cộng hãy dùng **HTTPS**.
- Không đặt `.htpasswd` trong `src` hoặc thư mục nào có thể tải về qua web.
