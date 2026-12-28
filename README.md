# Pickleball Tournier

Bộ trình chiếu và quản lý cho giải pickleball của CLB Pickleball Vietnam-Berlin: trình chiếu bảng xếp hạng và kết quả trên màn hình lớn, trang cá nhân cho người chơi trên điện thoại và các trang quản trị để nhập dữ liệu.

Tất cả chạy **không cần Internet** (phông chữ, hình ảnh và thư viện đều nằm trong thư mục `src`) và mọi đường dẫn đều là đường dẫn tương đối.

## Các trang

| Trang | Dùng cho |
|---|---|
| `src/turnier.html` | Trình chiếu tất cả: đơn và đôi cùng nhau, theo thứ tự bảng trong `gruppen.js` |
| `src/turnier-paare.html` | Trình chiếu nội dung đôi (bảng xếp hạng, kết quả, vòng loại trực tiếp) |
| `src/turnier-einzel.html` | Trình chiếu nội dung đơn |
| `src/turnier-summary.html` | Trình chiếu tóm tắt: trang mở đầu, kết quả các bảng đã hoàn tất, người thắng, bán kết, chung kết và trang kết thúc |
| `src/spielplan-3d.html` | Biểu đồ lịch thi đấu 3D tương tác cho giải được chọn (xem [Lịch thi đấu 3D](#lịch-thi-đấu-3d)) |
| `src/meinspiel.php` | Trang cá nhân: tìm người chơi, xem cặp đôi, bảng đấu, trận sắp tới và kết quả; tự sửa thông tin, đăng ký người mới hoặc nhập điểm |
| `src/docs/meinspiel.html` | Hướng dẫn sử dụng `meinspiel.php` có hướng dẫn từng bước (tiếng Việt và tiếng Đức), mở bằng nút **?** trên trang cá nhân |
| `src/admin/` | Quản trị: người chơi, cặp đôi, bảng/vòng đấu, trận đấu và kết quả, sân (courts), xuất Excel (xem [Trang quản trị](#trang-quản-trị)) |
| `src/index.html` | Trang khởi đầu, chuyển thẳng đến `meinspiel.php` |

Slide thứ 2 giới thiệu trang cá nhân `meinspiel.php`: tiêu đề, mô tả ngắn, công dụng và mã QR (khung cầu vồng động như slide Facebook) kèm địa chỉ. Với giải mặc định, mã QR dùng đường dẫn ngắn `meinspiel.php` và tự dùng giá trị trong `AKTUELLES_TURNIER`; giải khác sẽ kèm `?turnier=<turniercode>`. Đường dẫn trực tiếp không phụ thuộc vào quy tắc chuyển hướng `.htaccess`. Địa chỉ được lấy tự động từ địa chỉ trang trình chiếu, nên hãy mở trình chiếu bằng địa chỉ mà điện thoại cũng truy cập được, không dùng `localhost`.

Trình chiếu tự tải lại khi dữ liệu được lưu (qua `stand.php`). Phím tắt: ← → chuyển slide, nhấp chuột tạm dừng, `F` toàn màn hình, `P` tự chạy, `R` tải lại. Ngôn ngữ mặc định: `sprache` trong `data-<turniercode>/turnier.js`; đổi tạm bằng `?lang=vn` hoặc `?lang=de`.

Thêm `&fullscreen=true` vào đường dẫn trình chiếu để yêu cầu mở toàn màn hình, ví dụ `turnier.html?turnier=demo&fullscreen=true`. Nếu trình duyệt chặn tự động bật toàn màn hình, chức năng sẽ được gọi lại khi bạn nhấn phím hoặc nhấp chuột lần đầu.

Khi thanh điều khiển ẩn, chân trang chạy tin màu vàng về trận chưa có kết quả sớm nhất của mỗi sân trong toàn giải (cả đơn và đôi), gồm tên bảng và người chơi, kể cả trận đã quá giờ; cần có sân, giờ bắt đầu và đầy đủ người chơi. Các trận chưa biết đủ người chơi được bỏ qua. Bộ lọc `datum` cũng áp dụng cho tin này.

Trong bảng xếp hạng của trình chiếu, đội chưa đấu xong trận nào chưa có số thứ hạng (trừ khi được ghi cố định trong `rangliste`).

Để lọc trình chiếu theo ngày thi đấu, nhập `spielDatum` cho từng trận trong `admin/spiele.php` (định dạng `yyyy-MM-dd`), rồi mở ví dụ `turnier.html?turnier=demo&datum=2026-12-26`. Bộ lọc dùng được cho cả ba trang trình chiếu: bảng xếp hạng chỉ tính các trận trong ngày, không áp dụng `rangliste` thủ công và không tạo thêm các cặp đấu chưa có ngày. Mọi trận, kể cả chung kết đã có điểm, chỉ hiện đúng ngày thi đấu. Nếu không có `datum`, trình chiếu tự chọn ngày thi đấu gần nhất từ hôm nay trở đi, theo đúng nội dung đơn/đôi đang mở; nếu không còn ngày nào phía trước thì hiển thị tất cả như trước. Slide đầu hiển thị ngày đã chọn và giờ hiện tại theo định dạng `dd.MM.yyyy HH:mm`. Khi mọi trận có ngày thi đấu đã chọn (cả đơn và đôi) đều đã có điểm, giờ hiện tại được ẩn trên tất cả slide, còn ngày vẫn hiện; điểm chưa cố định cũng được tính. Nếu không có ngày được chọn hoặc ngày đó không có trận, giờ vẫn hiện. Trận chưa có `spielDatum` chỉ hiện khi không lọc.

## Khởi động

Cần PHP 8.1 trở lên (khuyên dùng 8.4, có `mbstring`, `intl`).

```bash
cd src
php -S 0.0.0.0:8000
```

- Trình chiếu: `http://<máy-chủ>:8000/turnier.html` (tất cả), `turnier-paare.html` hoặc `turnier-einzel.html`
- Lịch thi đấu 3D: `http://<máy-chủ>:8000/spielplan-3d.html`
- Trang cá nhân: `http://<máy-chủ>:8000/meinspiel.php`
- Quản trị: `http://localhost:8000/admin/`
- Giải khác: thêm `?turnier=<turniercode>`, ví dụ `http://localhost:8000/turnier.html?turnier=demo` hoặc `http://localhost:8000/admin/spieler.php?turnier=demo`

`0.0.0.0` cho phép điện thoại trong cùng mạng mở `meinspiel.php`. Nếu chỉ dùng trên một máy thì `localhost:8000` là đủ.

### Nhiều giải đấu (`data-<turniercode>`)

Mỗi giải dùng một thư mục `data-<turniercode>` trong `src`, ví dụ `data-noel26` (Giải Giáng sinh 2026) và `data-demo` (dữ liệu mẫu). Mã giải gồm chữ thường, chữ số và dấu gạch nối giữa các phần (`noel26`, `he-2027`).

- **Chọn giải:** chỉ cần `?turnier=<turniercode>` khi giải khác với `AKTUELLES_TURNIER` trong `configs/turnier-configs.php` (hiện tại `noel26`). Với giải mặc định, có thể bỏ hẳn tham số. Trình duyệt lấy giá trị mặc định này qua `admin/turnier-configsreader.php`.
- **Giữ giải khi chuyển trang:** các liên kết, tải dữ liệu và yêu cầu đến máy chủ chỉ thêm `?turnier=…` khi giải đang chọn khác với giải mặc định; nếu không, máy chủ dùng `AKTUELLES_TURNIER`. Điều này áp dụng cho thanh điều hướng quản trị, nút Excel, `quick.php` ↔ `spiele.php`, biểu đồ 3D, `meinspiel.php`, hướng dẫn, `stand.php` và mã QR trên slide 2.
- **Giải mới:** sao chép một thư mục, ví dụ `data-demo` thành `data-<turniercode>`, rồi sửa `turnier.js` và các tệp khác (hoặc nhập trong trang quản trị với `?turnier=<turniercode>`). Các thư mục bản nháp `spieler-change/`, `spieler-neu/`, `spiele-punkte/` được tạo tự động khi cần. Muốn giải mới là mặc định thì đổi `AKTUELLES_TURNIER`.
- **Mã trong tệp dữ liệu:** người chơi, cặp, sân, bảng và cách tính điểm được ghi bằng khóa `slug` (ví dụ `{ slug: 'anna-thuy', name: 'Anna Thúy' }`). Trang quản trị đọc `slug` (và cả `id` cũ) và luôn ghi lại thành `slug`; trình chiếu và `meinspiel.php` đổi `slug` thành `id` sau khi tải (`turnier-routing.js`).
- Bản nháp của người chơi trong mọi thư mục `data-*/` không được đưa vào Git (`.gitignore`).

### Đường dẫn giải đấu với Apache (Rewrite)

Trên Apache, mỗi giải có thể có đường dẫn đẹp với mã giải nằm trong đường dẫn, ví dụ `/pick-demo/noel26/turnier.html` thay cho `/pick-demo/turnier.html?turnier=noel26`. Quy tắc nằm trong `src/.htaccess` (thư mục gốc của trang, cùng chỗ với `turnier.html`).

**Cách hoạt động:** Apache **chuyển hướng** (HTTP 302) đường dẫn đẹp sang trang thật có `?turnier=<turniercode>`; trình duyệt sau đó hiện địa chỉ có tham số. Đây là chuyển hướng chứ không phải viết lại ngầm, vì các trang dùng đường dẫn tương đối (`assets/`, `data-<turniercode>/`, `../`) và JavaScript đọc mã giải từ `?turnier=` trong địa chỉ. Các tham số khác được giữ lại và nối phía sau (`QSA`).

| Đường dẫn đẹp | Chuyển đến | Trang |
|---|---|---|
| `/<tiền tố>/<turniercode>/<trang>` | `/<tiền tố>/<trang>?turnier=<turniercode>` | `turnier.html`, `turnier-paare.html`, `turnier-einzel.html`, `spielplan-3d.html`, `meinspiel.php`, cùng các địa chỉ nội bộ `stand.php`, `spieler-aenderung.php`, `spiel-punkte.php` |
| `/<tiền tố>/admin/<turniercode>/<trang>` | `/<tiền tố>/admin/<trang>?turnier=<turniercode>` | `index.html`, `spieler.php`, `paare.php`, `gruppen.php`, `spiele.php`, `courts.php`, `quick.php`, `export.php` |
| `/<tiền tố>/docs/<turniercode>/meinspiel.html` | `/<tiền tố>/docs/meinspiel.html?turnier=<turniercode>` | Hướng dẫn |

Ví dụ (cài trong thư mục `/pick-demo`):

- `/pick-demo/noel26/turnier-paare.html` → `/pick-demo/turnier-paare.html?turnier=noel26`
- `/pick-demo/noel26/meinspiel.php?p=anna-thuy` → `/pick-demo/meinspiel.php?turnier=noel26&p=anna-thuy`
- `/pick-demo/admin/noel26/quick.php?tab=einzel` → `/pick-demo/admin/quick.php?turnier=noel26&tab=einzel`
- `/pick-demo/docs/noel26/meinspiel.html?lang=de` → `/pick-demo/docs/meinspiel.html?turnier=noel26&lang=de`
- Cài thẳng ở gốc tên miền: `/noel26/turnier.html` → `/turnier.html?turnier=noel26`

**Tiền tố (thư mục cài đặt) tự nhận:** quy tắc lấy phần đứng trước `/<turniercode>/` trong địa chỉ (`%1` từ `REQUEST_URI`), nên `.htaccess` chạy ở gốc tên miền hay trong thư mục con bất kỳ mà **không cần sửa** và không cần `RewriteBase` hay đường dẫn nội bộ của máy chủ.

**Quy tắc chỉ áp dụng khi:**

- đường dẫn **không** phải tệp hoặc thư mục có thật (`!-f`, `!-d`), nên `admin/`, `docs/`, `assets/`, `data-…/` vẫn hoạt động bình thường;
- mã giải đúng dạng: chữ **thường**, chữ số, dấu gạch nối giữa các phần (`noel26`, `he-2027`); `Noel26` không được chuyển;
- tên trang nằm trong danh sách trên. **Không** được chuyển (báo 404): `/<turniercode>/`, `/<turniercode>/index.html`, `/admin/<turniercode>/` không có tên trang. Hãy dùng địa chỉ có tên trang, ví dụ `/noel26/meinspiel.php` cho mã QR hoặc liên kết gửi người chơi.

Không đặt mã giải trùng tên thư mục có sẵn (`admin`, `docs`, `assets`, `configs`, `lib`), và không thêm `?turnier=` vào đường dẫn đẹp (sau khi chuyển, tham số sẽ có hai lần).

**Yêu cầu trên máy chủ Apache:**

1. Bật module: `mod_rewrite` (đường dẫn giải) và `mod_setenvif` (đăng nhập quản trị), ví dụ `sudo a2enmod rewrite setenvif && sudo systemctl reload apache2`. XAMPP: trong `httpd.conf` bỏ dấu `#` trước `LoadModule rewrite_module modules/mod_rewrite.so`. Thiếu `mod_rewrite` thì quy tắc bị bỏ qua (`<IfModule>`), đường dẫn đẹp báo 404, nhưng địa chỉ có `?turnier=` vẫn chạy.
2. Cho phép `.htaccess`: cần `AllowOverride FileInfo Options AuthConfig` (hoặc `All`) cho thư mục cài đặt. `FileInfo` cho `RewriteEngine`/`SetEnvIf`, `Options` cho `Options -MultiViews` (tắt MultiViews để Apache không tự đoán tệp, ví dụ `turnier` → `turnier.html`), `AuthConfig` cho `Require all denied` trong `admin/.htaccess` và `configs/.htaccess`. Thiếu quyền thì Apache báo lỗi **500**. Ví dụ trong cấu hình Apache:

   ```apache
   <Directory "/var/www/html/pick-demo">
       AllowOverride FileInfo Options AuthConfig
   </Directory>
   ```

3. Tải lên cả `src/.htaccess` (nhiều chương trình FTP ẩn tệp bắt đầu bằng dấu chấm).

**Kiểm tra:** `curl -I https://<tên-miền>/pick-demo/noel26/turnier.html` phải trả về `302` với `Location: /pick-demo/turnier.html?turnier=noel26`.

Máy chủ PHP tích hợp (`php -S`) và Nginx không đọc `.htaccess`; khi đó dùng trực tiếp địa chỉ có `?turnier=`.

## Cấu trúc thư mục

```
src/
├─ data-noel26/          Dữ liệu giải đấu `noel26` (mỗi giải một thư mục `data-<turniercode>`)
│  ├─ turnier.js         Cài đặt chung
│  ├─ spieler.js         Người chơi
│  ├─ paare.js           Cặp đôi cố định
│  ├─ gruppen.js         Bảng đấu và vòng loại trực tiếp (thứ tự = thứ tự slide)
│  ├─ spiele.js          Trận đấu, sân, giờ, kết quả (0:0 = chưa đấu)
│  ├─ courts.js          Sân
│  ├─ spieler-change/    Yêu cầu sửa thông tin từ meinspiel.php (chờ duyệt)
│  ├─ spieler-neu/       Đăng ký người mới từ meinspiel.php (chờ duyệt)
│  └─ spiele-punkte/     Điểm do người chơi nhập trên meinspiel.php (chờ duyệt)
├─ data-demo/            Giải mẫu `demo` (cùng cấu trúc, dùng để thử hoặc làm mẫu cho giải mới)
├─ admin/                Trang quản trị (spieler, paare, gruppen, spiele, courts, export, quick)
│  └─ turnier-configsreader.php  Chọn giải (?turnier=…) và thư mục dữ liệu; báo giải mặc định cho trình duyệt
├─ configs/              Cài đặt PHP: admin-configs.php (NUR_LOKAL), turnier-configs.php (AKTUELLES_TURNIER); .htaccess bảo vệ cài đặt
├─ turnier-routing.js    Đọc ?turnier=…, đường dẫn đến data-<turniercode>/, thêm ?turnier vào liên kết
├─ .htaccess             (Apache) Chuyển đường dẫn /<turniercode>/… thành ?turnier=…
├─ lib/                  Hàm PHP dùng chung (js-daten.php, punkte.php, xlsx.php, …)
├─ docs/                 Hướng dẫn sử dụng (meinspiel.html, ?lang=vn|de)
├─ assets/               Hình ảnh, logo, phông chữ
├─ praesentation.js/.css Trình chiếu
├─ qrcode.js             Tạo mã QR (không cần Internet)
├─ spielplan-3d.html/.js Biểu đồ lịch thi đấu 3D cho giải được chọn
├─ index.html            Chuyển đến meinspiel.php
├─ meinspiel.php/.js     Trang cá nhân
├─ spieler-aenderung.php Nhận yêu cầu sửa và đăng ký từ meinspiel.php
├─ spiel-punkte.php      Nhận điểm do người chơi nhập từ meinspiel.php
└─ stand.php             Báo cho trình chiếu biết dữ liệu đã thay đổi
```

## Cài đặt quan trọng trong `data-<turniercode>/turnier.js`

| Khóa | Ý nghĩa |
|---|---|
| `name`, `titel`, `untertitel` | Tên chung, tên giải (chữ lớn ở slide đầu), dòng phụ; đều có thể ghi `{ de, vn }` |
| `veranstalter`, `ort`, `datum` | Ban tổ chức, địa điểm, ngày (hiện ở slide đầu, slide cuối và tệp Excel) |
| `sprache` | Ngôn ngữ mặc định của trình chiếu và `meinspiel.php` (`'vn'` hoặc `'de'`) |
| `altersklassen`, `skills` | Danh sách nhóm tuổi và trình độ để chọn trong `admin/spieler.php` và `meinspiel.php` (người chơi tự đánh giá) |
| `zeigeKlassen`, `klassenInTabellen` | Hiện nhóm tuổi/trình độ cạnh tên trên slide (trong vòng loại trực tiếp, bên dưới tên cùng tự giới thiệu), và cả trong bảng xếp hạng |
| `zaehlweisen` | Các cách tính điểm (`slug`, `name`, `punkte`, `vorsprung`, `standard`, tùy chọn `dauer` = số phút một trận cho kế hoạch trong tệp Excel); chọn cho từng bảng trong `admin/gruppen.php` |
| `aenderungenBis` | Ngày cuối (JJJJ-MM-TT) người chơi còn được sửa tên và đăng ký mới |
| `angabenBis` | Ngày cuối (JJJJ-MM-TT) người chơi còn được sửa tự giới thiệu, nhóm tuổi và trình độ |
| `facebook` | Trang Facebook, hiện thành mã QR ở slide cuối |
| `logo`, `hintergrund` | Logo; ảnh nền (`bild`, `unschaerfe`, `abdunkeln`, `false` = nền xanh đơn giản) |
| `spielmodusFolie`, `ergebnisFolien`, `spielplanFolien` | Bật/tắt slide thể thức thi đấu, slide kết quả từng bảng, slide „trận tiếp theo“ |
| `meinspielFolie` | (tùy chọn) `false` = ẩn slide 2 giới thiệu `meinspiel.php` |
| `ansichten` | Tên và dòng phụ riêng cho `turnier-einzel.html` (`einzel`) và `turnier-paare.html` (`paar`) |
| `abschluss` | Slide cuối (`titel`, `text`); `textOffen` tùy chọn thay `text` khi còn trận chưa có điểm trong ngày đã chọn (hoặc toàn giải nếu không lọc); `false` = bỏ |
| `autoplay` | Thời gian mỗi slide; `sekundenProSpiel` cho danh sách kết quả chạy (chạy đến khi thẻ cuối biến mất) |
| `neuLaden` | Trình chiếu tự tải lại khi dữ liệu thay đổi (`false` = tắt) |

Khi mọi trận của ngày được chọn đã có kết quả, tất cả slide hiện ngày màu vàng thay cho đồng hồ; dòng chạy trận tiếp theo cũng được ẩn.

Slide kết quả vòng bảng chỉ hiện các trận đã có điểm và được cố định (`punktefix: true`); cuối danh sách là số trận còn mở, kể cả trận chưa được xếp lịch. Khi tất cả đã hoàn tất, dòng này hiện tổng số trận. Khi lọc theo ngày, số này chỉ tính các trận của ngày đã chọn. Với bảng không có vòng tiếp theo (`weiter: 0`), khi mọi trận và cặp đấu đã hoàn tất và được cố định, sau danh sách kết quả sẽ có slide chúc mừng đội hoặc người đứng đầu. Slide này chỉ xuất hiện khi bộ lọc ngày không bỏ sót trận nào của bảng và được hiển thị ít nhất 8 giây khi tự chạy. Slide vòng loại trực tiếp không thay đổi.

## Lịch thi đấu 3D

Mở `spielplan-3d.html?turnier=<turniercode>` qua máy chủ; nếu không có tham số, trang dùng giải mặc định như trình chiếu. Từ `admin/spiele.php`, liên kết **„3D-Spielplan …“** mở giải đang chọn ở thẻ mới. Tên giải lấy từ `titel` trong `turnier.js`, dữ liệu lấy từ `data-<turniercode>/`; không cần thư viện ngoài. Khi mở tệp trực tiếp trong trình duyệt, phải thêm `?turnier=<turniercode>` vì không có máy chủ PHP để cung cấp giải mặc định. Sau khi lưu thay đổi, dùng nút **„Ansicht zurücksetzen und neu laden“** để tải lại dữ liệu; góc nhìn và các lựa chọn cũng trở về mặc định.

- Trục X là người hoặc đội tham gia, trục Y là ngày và giờ, trục Z có thể hiển thị bảng/vòng đấu hoặc sân; nút **X / Y tauschen** đổi hai trục X và Y. Khi hiển thị sân trên trục Z, màu bóng biểu thị loại bảng/vòng: vòng bảng, bán kết hoặc chung kết. Trục thời gian bắt đầu trước trận đầu tiên đang hiển thị một giờ; các ngày được ngăn bằng khoảng trống.
- Mặc định hiện tất cả ngày; có thể chọn một ngày và chọn xem từng người hoặc đội tham gia (người đánh đơn và cặp đôi). Khi trục Z hiển thị nhóm, các sân dùng màu theo thứ tự trong `courts.js`: trắng, vàng, đen, sau đó là các màu khác. Khi trục Z hiển thị sân, màu biểu thị loại nhóm/vòng đấu: vòng bảng, bán kết hoặc chung kết. Bảng chú giải thay đổi theo lựa chọn trục Z. Các trận loại trực tiếp chưa biết người chơi có tên trận và thời gian, sân thay vì tên người.
- Di chuột lên nhãn trục hoặc dùng các ô chọn để làm nổi bật theo người/đội, bảng, sân hoặc thời gian. Chọn một người chỉ làm nổi bật hình cầu của người đó hoặc đội có người đó; chọn một cặp chỉ làm nổi bật hình cầu các trận hai người cùng đánh. Một đường nối các trận của người/đội đã chọn theo thứ tự thời gian. Hình cầu của người khác và đối thủ mờ đi. Nhấp nhãn để giữ lựa chọn, nhấp chỗ trống để bỏ; di chuột hoặc chạm vào hình cầu để xem chi tiết.
- Kéo để xoay; chọn **Verschieben** rồi kéo để di chuyển, hoặc giữ Shift khi kéo bằng chuột. Trên máy tính bảng có thể kéo bằng một ngón và dùng hai ngón để phóng to/thu nhỏ; trên máy tính dùng con lăn hoặc các nút **+ / −**. Có nút toàn màn hình và đặt lại góc nhìn.
- Trận thiếu ngày, giờ hoặc sân hợp lệ, hay có bảng, người hoặc cặp không xác định sẽ không hiện trong biểu đồ; trang báo các lỗi dữ liệu này.

## Trang cá nhân `meinspiel.php`

- Trình duyệt ghi nhớ **người chơi đã chọn** và **ngôn ngữ** (localStorage `meinspiel-person`, `meinspiel-sprache`). Lần sau mở trang sẽ hiện lại người và ngôn ngữ đó. `?p=<id>` và `?lang=vn|de` trong địa chỉ được ưu tiên.
- Khi chưa có người chơi được chọn, cửa sổ chào người dùng mới hướng dẫn nhập tên hoặc mở trợ giúp bằng nút **?**.
- **Thứ hạng trong bảng**: ở mục *Bảng đấu của tôi* thứ hạng hiện tại hiện lớn bên phải tên bảng (hạng 1 màu vàng kim, hạng 2 màu bạc như trình chiếu); ở các trận vòng bảng đã đấu, trước tên mỗi đội có thứ hạng của đội đó. Thứ hạng chỉ hiện khi đội đã đấu xong ít nhất một trận (hoặc được ghi cố định trong `rangliste`), cách tính giống trình chiếu.
- **Luật thi đấu**: hiển thị trong khung giấy kẻ dòng như một trang sổ tay. Quy tắc đầu tiên liệt kê động, không trùng tên, các cách tính điểm đang dùng trong các bảng và vòng loại trực tiếp, gồm tên và số điểm lấy từ cấu hình trong `turnier.js` và các nhóm có trận đã xếp trong `spiele.js`/`gruppen.js`. Thắng được 2 điểm, thua 0 điểm; khi bằng điểm, lần lượt xét số trận thắng, hiệu số điểm của tất cả các trận, tổng điểm ghi được, đối đầu trực tiếp và bốc thăm. Với nội dung không có vòng loại trực tiếp, bảng xếp hạng quyết định thứ hạng cuối cùng. Danh sách các nội dung này cũng được tạo tự động, không ghi cứng tên giải trong giao diện.
- **Trận đấu theo ngày**: cả *Upcoming / Sắp diễn ra* và *Trận đấu của tôi* được chia thành từng ngày `dd.MM.yyyy` và sắp theo ngày, giờ, sân. Ngày hiện tại dùng thẻ 3D, các ngày khác dùng thẻ phẳng; trận không có ngày nằm cuối. *Upcoming* chỉ hiện giờ mở sớm nhất trong mỗi ngày, không tính trận đã xong.
- Nút **?** ở góc trên mở hướng dẫn `docs/meinspiel.html` theo ngôn ngữ đang chọn. Hướng dẫn có điện thoại mẫu, đi qua từng bước (nút Tiếp/Quay lại hoặc phím ← →), tóm tắt quy tắc và câu hỏi thường gặp. Ngày `aenderungenBis` và `angabenBis` được lấy từ `turnier.js`.

## Người chơi tự sửa thông tin và đăng ký

Trên `meinspiel.php`, tên và đăng ký mới chỉ đến hết ngày `aenderungenBis`; tự giới thiệu, nhóm tuổi và trình độ đến hết ngày `angabenBis`:

- Nút bút cạnh tên mở cửa sổ sửa **tên, tự giới thiệu (Selbstbeschreibung), nhóm tuổi, trình độ**. Nhóm tuổi và trình độ là **tự đánh giá** của người chơi, dùng để ban tổ chức lên kế hoạch bảng đấu và trận đấu (xếp người cùng trình độ, cùng nhóm tuổi, trận đấu cân sức); trang ghi rõ „(tự đánh giá)“ / „(Selbsteinschätzung)“ bên cạnh. Trang quản trị `admin/spieler.php` chỉ ghi ngắn *Altersklasse* và *Skill* cho gọn, ban tổ chức có thể sửa lại khi xếp bảng. Thay đổi được lưu thành bản nháp trong `data-<turniercode>/spieler-change/<slug>.js`, **không** sửa `spieler.js`.
- Người đã được xếp cặp, bảng hoặc trận chỉ được sửa cách viết tên (dấu, chữ hoa/thường), vì mã người chơi (ID) phải giữ nguyên.
- Nếu không tìm thấy tên, có thể **đăng ký người mới**; đăng ký nằm trong `data-<turniercode>/spieler-neu/<slug>.js` và vẫn sửa hoặc xóa được.
- Cặp đôi, bảng đấu và trận đấu chỉ do ban tổ chức sắp xếp.

Trong `admin/spieler.php`, bản nháp hiện ngay dưới người chơi tương ứng và đăng ký mới nằm cuối danh sách, mỗi mục có **Übernehmen** (áp dụng vào `spieler.js`, xóa tệp nháp) và **Löschen** (bỏ).

## Người chơi tự nhập điểm

- Trên thẻ trận đấu ở `meinspiel.php` có nút **Nhập điểm** từ giờ bắt đầu sớm nhất của các trận trong ngày, khi trận đã có bảng và hai bên và `punktefix` chưa được đặt. Thiếu ngày thi đấu hoặc giờ bắt đầu hợp lệ của ngày thì không thể nhập; trận cụ thể không cần giờ riêng hoặc sân. Cần xác định sân trước khi ban tổ chức duyệt điểm.
- Cửa sổ hiện bảng, cách tính điểm, sân và hai dòng tên đội với ô nhập điểm (nút −/+ và phím mũi tên lên/xuống). Chỉ chấp nhận số nguyên 0–99, không 0:0, không hòa, một bên phải đạt ít nhất số điểm của cách tính điểm.
- Điểm được lưu thành bản nháp `data-<turniercode>/spiele-punkte/<gruppe>_<a>_<b>.js`, **không** sửa `spiele.js`.
- Trong `admin/spiele.php`, bản nháp hiện trong dòng màu vàng dưới trận đấu với **Übernehmen** (ghi điểm vào `spiele.js`) và **Löschen**; ô vàng trên bảng nhắc mọi bản nháp, cũng có **Übernehmen**, **Löschen** và liên kết **„zur Zeile“** (bỏ bộ lọc nếu cần và đánh dấu dòng). Bộ lọc **Spiel mit Punktentwurf** chỉ hiện các trận có bản nháp. Trên điện thoại trong giải, bản nháp cũng xử lý được trong `admin/quick.php`. Ô **fix** (`punktefix: true`) khóa điểm, người chơi không nhập được nữa.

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

Thời lượng một trận lấy từ `dauer` (phút) của cách tính điểm trong `data-<turniercode>/turnier.js`; không có thì ước tính bằng điểm × 1,4, làm tròn 5 phút (11 điểm ≈ 15 phút). Kết thúc dự kiến = giờ bắt đầu + thời lượng. Chỉ xuất dữ liệu **đã lưu**. Không cần tiện ích PHP `zip` (`lib/xlsx.php` tự tạo tệp).

## Trang quản trị

Mở `http://localhost:8000/admin/`. Thanh trên cùng có các trang **Spieler · Paare · Gruppen · Spiele · Courts**, nút vàng **„… speichern“** (lưu tệp dữ liệu tương ứng) và nút xanh **Excel**. Trên điện thoại, bảng hiện thành từng thẻ và thanh trên cùng tự xuống dòng.

| Trang | Chức năng chính |
|---|---|
| `spieler.php` | Tên, tự giới thiệu (Selbstbeschreibung, một dòng, tối đa 60 ký tự), giới tính, nhóm tuổi, trình độ. Lọc nam/nữ/bản nháp, sắp xếp A–Z. Người đã dùng trong cặp/bảng/trận không xóa được. Bản nháp sửa đổi và đăng ký mới từ `meinspiel.php` hiện ngay trong bảng |
| `paare.php` | Cặp đôi cố định; danh sách chọn người hiện phần tự giới thiệu thay cho ID |
| `gruppen.php` | Bảng và vòng loại trực tiếp: loại, đơn/đôi, tên hiển thị, mô tả `{de, vn}`, thành viên, số đội đi tiếp, cách tính điểm, hỗn hợp, khóa. Góc phải mỗi bảng hiện „x von n Spielen“ (số trận đã tạo / số trận có thể); ▲/▼ đổi thứ tự (= thứ tự slide) |
| `spiele.php` | Trận đấu luôn xếp theo bảng; ▲/▼ đổi vị trí trong bảng. Chọn một bảng thì nút „x von n Spielen der Gruppe hinzufügen“ tạo các cặp đấu còn thiếu. Sân, ngày thi đấu, giờ, điểm, ô **fix**, bản nháp điểm của người chơi |
| `courts.php` | Sân và tên sân `{de, vn}` |
| `export.php` | Tải tệp Excel (xem phần dưới) |

Trong `gruppen.php`, có thể đánh dấu bảng và vòng loại trực tiếp đôi là **gemischt**. Danh sách **Weiterkommen in Zielgruppe** chỉ đề xuất vòng cùng loại: đơn, đôi không hỗn hợp hoặc đôi hỗn hợp. Các liên kết cũ không phù hợp vẫn được giữ và ghi „fehlt oder passt nicht“; hãy đánh dấu các vòng hỗn hợp tương ứng hoặc chọn lại đích.

Trong `spiele.php`, bộ lọc trạng thái được trình duyệt ghi nhớ. Nếu bộ lọc không khớp trận nào, thông báo **„Alle Spiele anzeigen“** cho phép bỏ các bộ lọc.

### Sửa nhanh trận đấu trong giải: `admin/quick.php`

Trang riêng (không có thanh điều hướng của các trang khác), dành cho điện thoại/máy tính bảng trong lúc thi đấu: chỉ sửa **giờ bắt đầu, sân, điểm** và **fix** của các trận đã có. Tạo trận, đổi bảng hoặc đội vẫn làm trong `spiele.php`.

- Trước tiên chọn **Spieldatum** rồi bấm **Anzeigen**; trang chỉ hiện các trận của ngày đó.
- Ba thẻ **Doppel**, **Gemischte** (bảng có `gemischt: true`) và **Einzel**; mỗi thẻ ghi số trận chưa xong/đã xong. Trang nhớ thẻ đang chọn.
- Ô chọn bên trái nút lưu: một bảng của thẻ đó hoặc **Alle Gruppen** (mặc định). Khi xem tất cả, trận của mỗi bảng nằm trong một vùng **thu gọn/mở rộng** được (trang nhớ vùng nào đang đóng; vùng đóng có trận đã sửa hiện số màu xanh).
- Mỗi trận là một thẻ. Trên cùng là **trận chưa xong hoặc chưa fix** (nền vàng nhạt), bên dưới là vùng **„Fertige Spiele“** với các trận đã có điểm và đã fix (nền trắng); vùng này **đóng sẵn** khi mở trang, bấm vào tiêu đề để mở. Trong mỗi phần sắp theo bảng, giờ và sân.
- Bấm vào tiêu đề **„Offene Spiele“** thu gọn mọi bảng trong phần đó (nếu tất cả đã thu gọn thì mở lại). Bấm vào **„Fertige Spiele“** khi vùng đang mở: lần đầu thu gọn mọi bảng bên trong, lần sau đóng cả vùng.
- Trận **đã xong** (có điểm và fix): giờ và sân bị khóa; muốn sửa thì bỏ chọn **fix** trước (máy chủ cũng kiểm tra).
- Thẻ đã sửa có viền xanh, thẻ sai (hòa, thiếu điểm tối thiểu, điểm khi chưa có sân, giờ sai) có viền đỏ và lời nhắc. Thanh thẻ, ô chọn bảng, nút vàng **lưu** (chỉ có biểu tượng đĩa, số nhỏ là số trận đã sửa, **!** đỏ khi còn thẻ sai) và nút nhỏ **↻ tải lại** luôn nằm trên cùng; nút lưu lưu một lần mọi thay đổi ở cả ba thẻ. Nút tải lại lấy dữ liệu mới (ví dụ bản nháp mới của người chơi) và hỏi trước nếu còn thay đổi chưa lưu.
- Điểm do người chơi nhập trên `meinspiel.php` hiện trên thẻ với hai nút: **Übernehmen** điền vào ô điểm (sau khi bấm lưu, bản nháp bị xóa) và **Löschen** xóa bản nháp ngay (hỏi trước, các thay đổi chưa lưu vẫn giữ nguyên).
- Đầu danh sách có ô vàng **nhắc các bản nháp điểm** của người chơi (của cả ba thẻ) với bảng, đội, điểm và giờ nhập; liên kết **„zur Karte“** chuyển sang đúng thẻ, mở vùng đang đóng và đánh dấu thẻ trận đó; **Übernehmen** và **Löschen** như trên thẻ.
- Trên thẻ, mỗi người chơi một dòng với **biểu tượng giới tính** nhỏ (như các trang quản trị khác); sau tên có phần **tự giới thiệu** (`beschreibung` trong `spieler.js`) chữ nhỏ trong ngoặc (cũng trong ô nhắc bản nháp).
- Trước tên đội/người chơi có ô **thứ hạng trong bảng** (theo dữ liệu đã lưu, cùng quy tắc như trình chiếu; hạng 1 vàng, hạng 2 bạc) khi bên đó đã có trận kết thúc.
- Trang tự kiểm tra dữ liệu mỗi 5 giây (các tệp dữ liệu và bản nháp điểm). Khi có thay đổi (lưu ở máy khác, người chơi gửi bản nháp mới), trang **tự tải lại** và giữ thẻ, vùng „Fertige Spiele“ và vị trí cuộn. Nếu còn thay đổi chưa lưu, trang không tải lại mà hiện lời nhắc với nút **„Jetzt neu laden“**. Sau khi lưu, trang tải lại nên thứ hạng luôn mới.
- Liên kết nhỏ **„Spiele-Admin ›“** trên đầu trang mở `spiele.php`; từ `spiele.php` liên kết **„Schnell ändern ›“** dẫn về trang này.
- Chỉ lưu khi các trận đó trong `spiele.js` chưa bị thay đổi ở nơi khác; trước khi lưu sao lưu thành `spiele.js.bak`.

Trước mỗi lần lưu, tệp cũ được sao lưu thành `*.bak` (không đưa vào Git). Trình chiếu tự tải lại sau khi lưu.

## Bảo vệ thư mục `/admin` bằng tên đăng nhập và mật khẩu

Các trang quản trị tự kiểm tra đăng nhập (Basic Auth) trong `src/admin/admin-lib.php`, nên chạy được trên mọi máy chủ PHP mà **không cần đường dẫn tuyệt đối** trong `.htaccess`:

- Trên chính máy chủ (`127.0.0.1`) vào được không cần mật khẩu.
- Từ máy khác: trình duyệt hỏi tên và mật khẩu trong `src/admin/.htpasswd`.
- Không có `.htpasswd` thì từ máy khác bị chặn (`NUR_LOKAL = true` trong `src/configs/admin-configs.php`).

### Cài đặt

1. Tạo `src/admin/.htpasswd` (mật khẩu **bcrypt**, mỗi dòng một người):

   ```bash
   htpasswd -B -c src/admin/.htpasswd chef
   ```

   (XAMPP Windows: `C:\xampp\apache\bin\htpasswd.exe -B -c src\admin\.htpasswd chef`.) Thêm người khác thì bỏ `-c`. Định dạng cũ `$apr1$` **không** dùng được.

2. Tải `src/admin/.htaccess`, `src/admin/.htpasswd` và cả thư mục `src/configs/` (gồm `.htaccess`) lên máy chủ; thiếu `configs/admin-configs.php` thì trang quản trị không chạy. Lưu ý: nhiều chương trình FTP ẩn tệp bắt đầu bằng dấu chấm. `.htpasswd` không nằm trong Git (`.gitignore`).

3. `.htaccess` chuyển thông tin đăng nhập cho PHP (cần khi PHP chạy dạng CGI/FPM) và chặn tải `.htpasswd`.

### Nginx

Nginx không đọc `.htaccess`. Thêm vào cấu hình để chặn `.htpasswd` và thư mục `configs/`, và chuyển đăng nhập cho PHP (đổi `/configs/` nếu trang nằm trong thư mục con):

```nginx
location ~ /\.ht { deny all; }
location ^~ /configs/ { deny all; }
location ~ \.php$ {
    fastcgi_param HTTP_AUTHORIZATION $http_authorization;
    # … cấu hình PHP (fastcgi_pass …) như thường lệ
}
```

### Lưu ý

- Chỉ bảo vệ thư mục `admin/`. `meinspiel.php`, `spieler-aenderung.php` và `stand.php` phải để mở cho người chơi và trình chiếu.
- Đăng nhập Basic gửi mật khẩu dưới dạng gần như văn bản thường; trên mạng công cộng hãy dùng **HTTPS**.
