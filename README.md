# Pickleball Tournier

Bộ trình chiếu và quản lý cho giải pickleball của CLB Pickleball Vietnam-Berlin: trình chiếu bảng xếp hạng và kết quả trên màn hình lớn, trang cá nhân cho người chơi trên điện thoại và các trang quản trị để nhập dữ liệu.

Tất cả chạy **không cần Internet** (phông chữ, hình ảnh và thư viện đều nằm trong thư mục `src`) và mọi đường dẫn đều là đường dẫn tương đối.

## Các trang

| Trang | Dùng cho |
|---|---|
| `src/turnier.html` | Trình chiếu tất cả: đơn và đôi cùng nhau, theo thứ tự bảng trong `gruppen.js` |
| `src/turnier-paare.html` | Trình chiếu nội dung đôi (bảng xếp hạng, kết quả, vòng loại trực tiếp) |
| `src/turnier-einzel.html` | Trình chiếu nội dung đơn |
| `src/meinspiel.php` | Trang cá nhân: tìm người chơi, xem cặp đôi, bảng đấu, trận sắp tới và kết quả; tự sửa thông tin, đăng ký người mới hoặc nhập điểm |
| `src/docs/meinspiel.html` | Hướng dẫn sử dụng `meinspiel.php` có hướng dẫn từng bước (tiếng Việt và tiếng Đức), mở bằng nút **?** trên trang cá nhân |
| `src/admin/` | Quản trị: người chơi, cặp đôi, bảng/vòng đấu, trận đấu và kết quả, sân (courts) |

Slide thứ 2 giới thiệu trang cá nhân `meinspiel.php`: tiêu đề, mô tả ngắn, công dụng và mã QR (khung cầu vồng động như slide Facebook) kèm địa chỉ. Địa chỉ được lấy tự động: `meinspiel.php` cùng thư mục với trang trình chiếu (ví dụ `http://192.168.1.20:8000/turnier.html` → `http://192.168.1.20:8000/meinspiel.php`), nên hãy mở trình chiếu bằng địa chỉ mà điện thoại cũng truy cập được, không dùng `localhost`.

Trình chiếu tự tải lại khi dữ liệu được lưu (qua `stand.php`). Phím tắt: ← → chuyển slide, nhấp chuột tạm dừng, `F` toàn màn hình, `P` tự chạy, `R` tải lại. Ngôn ngữ mặc định: `sprache` trong `data/turnier.js`; đổi tạm bằng `?lang=vn` hoặc `?lang=de`.

Trong bảng xếp hạng của trình chiếu, đội chưa đấu xong trận nào chưa có số thứ hạng (trừ khi được ghi cố định trong `rangliste`).

## Khởi động

Cần PHP 8.1 trở lên (khuyên dùng 8.4, có `mbstring`, `intl`).

```bash
cd src
php -S 0.0.0.0:8000
```

- Trình chiếu: `http://<máy-chủ>:8000/turnier.html` (tất cả), `turnier-paare.html` hoặc `turnier-einzel.html`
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
│  ├─ spieler-neu/       Đăng ký người mới từ meinspiel.php (chờ duyệt)
│  └─ spiele-punkte/     Điểm do người chơi nhập trên meinspiel.php (chờ duyệt)
├─ admin/                Trang quản trị (spieler, paare, gruppen, spiele, courts)
├─ lib/                  Hàm PHP dùng chung (js-daten.php, punkte.php, xlsx.php, …)
├─ docs/                 Hướng dẫn sử dụng (meinspiel.html, ?lang=vn|de)
├─ assets/               Hình ảnh, logo, phông chữ
├─ praesentation.js/.css Trình chiếu
├─ meinspiel.php/.js     Trang cá nhân
├─ spieler-aenderung.php Nhận yêu cầu sửa và đăng ký từ meinspiel.php
├─ spiel-punkte.php      Nhận điểm do người chơi nhập từ meinspiel.php
└─ stand.php             Báo cho trình chiếu biết dữ liệu đã thay đổi
```

Trước mỗi lần lưu, trang quản trị sao lưu tệp cũ thành `*.bak` (không đưa vào Git).

## Cài đặt quan trọng trong `data/turnier.js`

| Khóa | Ý nghĩa |
|---|---|
| `titel`, `veranstalter`, `ort`, `datum` | Tên giải, ban tổ chức, địa điểm, ngày |
| `sprache` | Ngôn ngữ mặc định của trình chiếu và `meinspiel.php` (`'vn'` hoặc `'de'`) |
| `altersklassen`, `skills` | Danh sách nhóm tuổi và trình độ để chọn trong `admin/spieler.php` và `meinspiel.php` |
| `aenderungenBis` | Ngày cuối (JJJJ-MM-TT) người chơi còn được tự sửa thông tin và đăng ký mới |
| `punkteNachMinuten` | Số phút sau giờ bắt đầu trận mà người chơi mới được nhập điểm (mặc định 20) |
| `facebook` | Trang Facebook, hiện thành mã QR ở slide cuối |
| `logo`, `hintergrund` | Logo và ảnh nền |
| `autoplay` | Thời gian mỗi slide; `sekundenProSpiel` cho danh sách kết quả chạy (chạy đến khi thẻ cuối biến mất) |
| `neuLaden` | Trình chiếu tự tải lại khi dữ liệu thay đổi (`false` = tắt) |

## Trang cá nhân `meinspiel.php`

- Trình duyệt ghi nhớ **người chơi đã chọn** và **ngôn ngữ** (localStorage `meinspiel-person`, `meinspiel-sprache`). Lần sau mở trang sẽ hiện lại người và ngôn ngữ đó. `?p=<id>` và `?lang=vn|de` trong địa chỉ được ưu tiên.
- **Thứ hạng trong bảng**: ở mục *Bảng đấu của tôi* thứ hạng hiện tại hiện lớn bên phải tên bảng (hạng 1 màu vàng kim, hạng 2 màu bạc như trình chiếu); ở các trận vòng bảng đã đấu, trước tên mỗi đội có thứ hạng của đội đó. Thứ hạng chỉ hiện khi đội đã đấu xong ít nhất một trận (hoặc được ghi cố định trong `rangliste`), cách tính giống trình chiếu.
- Nút **?** ở góc trên mở hướng dẫn `docs/meinspiel.html` theo ngôn ngữ đang chọn. Hướng dẫn có điện thoại mẫu, đi qua từng bước (nút Tiếp/Quay lại hoặc phím ← →), tóm tắt quy tắc và câu hỏi thường gặp. Ngày `aenderungenBis` và `punkteNachMinuten` được lấy từ `turnier.js`.

## Người chơi tự sửa thông tin và đăng ký

Trên `meinspiel.php`, đến hết ngày `aenderungenBis`:

- Nút bút cạnh tên mở cửa sổ sửa **tên, giới thiệu, nhóm tuổi, trình độ**. Thay đổi được lưu thành bản nháp trong `data/spieler-change/<id>.js`, **không** sửa `spieler.js`.
- Người đã được xếp cặp, bảng hoặc trận chỉ được sửa cách viết tên (dấu, chữ hoa/thường), vì mã người chơi (ID) phải giữ nguyên.
- Nếu không tìm thấy tên, có thể **đăng ký người mới**; đăng ký nằm trong `data/spieler-neu/<id>.js` và vẫn sửa hoặc xóa được.
- Cặp đôi, bảng đấu và trận đấu chỉ do ban tổ chức sắp xếp.

Trong `admin/spieler.php`, bản nháp hiện ngay dưới người chơi tương ứng và đăng ký mới nằm cuối danh sách, mỗi mục có **Übernehmen** (áp dụng vào `spieler.js`, xóa tệp nháp) và **Löschen** (bỏ).

## Người chơi tự nhập điểm

- Trên thẻ trận đấu ở `meinspiel.php` có nút **Nhập điểm** khi trận đã có bảng, hai bên, sân và giờ bắt đầu (không phải 00:00), đã qua ít nhất `punkteNachMinuten` phút (trong `turnier.js`, mặc định 20) kể từ giờ bắt đầu, và `punktefix` không được đặt (hoặc điểm vẫn là 0:0).
- Cửa sổ hiện bảng, cách tính điểm, sân và hai dòng tên đội với ô nhập điểm (nút −/+ và phím mũi tên lên/xuống). Chỉ chấp nhận số nguyên 0–99, không 0:0, không hòa, một bên phải đạt ít nhất số điểm của cách tính điểm.
- Điểm được lưu thành bản nháp `data/spiele-punkte/<gruppe>_<a>_<b>.js`, **không** sửa `spiele.js`.
- Trong `admin/spiele.php`, bản nháp hiện trong dòng màu vàng dưới trận đấu với **Übernehmen** (ghi điểm vào `spiele.js`) và **Löschen**; bộ lọc **Spiel mit Punktentwurf** chỉ hiện các trận có bản nháp. Ô **fix** (`punktefix: true`) khóa điểm, người chơi không nhập được nữa.

## Xuất Excel (lập kế hoạch trận đấu)

Nút xanh **Excel** bên phải nút lưu trên mọi trang quản trị (`admin/export.php`) tải về tệp `turnier-<ngày>_<giờ>.xlsx`. Các trang tính được nhóm theo bảng, sân hoặc giới tính, mỗi nhóm ghi số mục và có thể thu gọn/mở rộng bằng **+/−** bên trái:

| Trang tính | Nội dung |
|---|---|
| **Übersicht** | Số liệu chính: số trận có thể/đã tạo/còn thiếu, đã đấu/chưa đấu, tổng thời gian thi đấu, thời gian tối thiểu với số sân hiện có, khung giờ; bảng từng bảng/vòng và từng sân (thời gian thi đấu, thời gian trống, mức sử dụng) |
| **Hinweise** | Xung đột (một sân hoặc một người chơi cùng lúc hai trận), trận trùng, trận còn thiếu, trận chưa có sân/giờ, nghỉ quá ngắn |
| **Spielplan** | Mọi trận theo bảng, giờ bắt đầu và kết thúc dự kiến, sân, kết quả, trạng thái, cả các cặp đấu còn thiếu |
| **Zeitplan** | Bảng giờ bắt đầu × sân |
| **Courts** | Các trận của từng sân theo giờ |
| **Gruppen**, **Paare**, **Spieler** | Thành viên với số trận, số trận thắng, giờ thi đấu; người chơi kèm đồng đội và bảng |

Thời lượng một trận lấy từ `dauer` (phút) của cách tính điểm trong `data/turnier.js`; không có thì ước tính bằng điểm × 1,4, làm tròn 5 phút (11 điểm ≈ 15 phút). Kết thúc dự kiến = giờ bắt đầu + thời lượng. Chỉ xuất dữ liệu **đã lưu**. Không cần tiện ích PHP `zip` (`lib/xlsx.php` tự tạo tệp).

## Bảo vệ thư mục `/admin` bằng tên đăng nhập và mật khẩu

Các trang quản trị tự kiểm tra đăng nhập (Basic Auth) trong `src/admin/admin-lib.php`, nên chạy được trên mọi máy chủ PHP mà **không cần đường dẫn tuyệt đối** trong `.htaccess`:

- Trên chính máy chủ (`127.0.0.1`) vào được không cần mật khẩu.
- Từ máy khác: trình duyệt hỏi tên và mật khẩu trong `src/admin/.htpasswd`.
- Không có `.htpasswd` thì từ máy khác bị chặn (`NUR_LOKAL = true` trong `src/admin/admin-configs.php`).

### Cài đặt

1. Tạo `src/admin/.htpasswd` (mật khẩu **bcrypt**, mỗi dòng một người):

   ```bash
   htpasswd -B -c src/admin/.htpasswd chef
   ```

   (XAMPP Windows: `C:\xampp\apache\bin\htpasswd.exe -B -c src\admin\.htpasswd chef`.) Thêm người khác thì bỏ `-c`. Định dạng cũ `$apr1$` **không** dùng được.

2. Tải `src/admin/.htaccess` và `src/admin/.htpasswd` lên máy chủ. Lưu ý: nhiều chương trình FTP ẩn tệp bắt đầu bằng dấu chấm. `.htpasswd` không nằm trong Git (`.gitignore`).

3. `.htaccess` chuyển thông tin đăng nhập cho PHP (cần khi PHP chạy dạng CGI/FPM) và chặn tải `.htpasswd`.

### Nginx

Nginx không đọc `.htaccess`. Thêm vào cấu hình để chặn `.htpasswd` và chuyển đăng nhập cho PHP:

```nginx
location ~ /\.ht { deny all; }
location ~ \.php$ {
    fastcgi_param HTTP_AUTHORIZATION $http_authorization;
    # … cấu hình PHP (fastcgi_pass …) như thường lệ
}
```

### Lưu ý

- Chỉ bảo vệ thư mục `admin/`. `meinspiel.php`, `spieler-aenderung.php` và `stand.php` phải để mở cho người chơi và trình chiếu.
- Đăng nhập Basic gửi mật khẩu dưới dạng gần như văn bản thường; trên mạng công cộng hãy dùng **HTTPS**.
