# Panduan Pemasangan di Server Lab (Debian + nginx + SQLite)
## ALAMAT DEBIAN SERVER 10.10.10.11
Panduan ini untuk memasang portal di satu server Debian di jaringan lokal sekolah.
Susunannya:

```
PC siswa ──https──▶ nginx :443 (sertifikat self-signed)
                      └─▶ Next.js (next start) di 127.0.0.1:3000  ← dijalankan systemd
                             ├─ data/lab.db       (SQLite: materi + Papan Ide)
                             └─ data/uploads/     (file praktikum yang diunggah admin)
```

Contoh di bawah memakai folder `/srv/lab-informatika`, user sistem `labweb`,
nama host `hilarius.com`, dan IP server `10.10.10.11`. Sesuaikan dengan kondisi lab.

> **Yang perlu dibackup hanya folder `data/` dan file `.env.local`.** Semua yang lain bisa
> dibuat ulang dari kode sumber.

---

## 1. Paket yang dibutuhkan

```bash
sudo apt update
sudo apt install -y git curl unzip nginx sqlite3 openssl rsync bind9-dnsutils  ##bind9 saya tambah sendiri
sudo timedatectl set-timezone Asia/Jakarta
```

**Node.js ≥ 20.9** (dipakai untuk menjalankan server):

- Debian 13 (trixie): `sudo apt install -y nodejs` sudah cukup (Node 20).
- Debian 12 (bookworm) bawaannya Node 18 — terlalu lama. Pakai NodeSource:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash -
  sudo apt install -y nodejs
  ```

Cek: `node -v`.

## 2. User & folder aplikasi

```bash
sudo useradd --system --create-home --shell /bin/bash labweb
sudo mkdir -p /srv/lab-informatika
sudo chown labweb:labweb /srv/lab-informatika
```

**Bun** (dipakai untuk `install`, `build`, dan skrip database) dipasang untuk user `labweb`:

```bash
sudo -u labweb -i
curl -fsSL https://bun.sh/install | bash
exec bash          # supaya ~/.bun/bin masuk PATH
bun -v
```

## 3. Ambil kode & build

Masih sebagai user `labweb`:

```bash
cd /srv/lab-informatika
git clone <url-repo> .
```

Tidak pakai git? Salin dari PC pengembang, tanpa folder hasil build dan data:

```bash
rsync -av --exclude node_modules --exclude .next --exclude data --exclude .env.local \
  ./ user@10.10.10.11:/srv/lab-informatika/
```

Lalu buat `.env.local`:

```bash
cp .env.example .env.local
chmod 600 .env.local
nano .env.local
```

Isi minimal untuk server:

```ini
ADMIN_PASSWORD=kata-sandi-admin-yang-kuat
# buat dengan: openssl rand -hex 32
ADMIN_SESSION_SECRET=isi-hasil-openssl-rand
# wajib true bila diakses lewat https (cookie login hanya dikirim lewat https)
ADMIN_COOKIE_SECURE=true

DATABASE_URL=file:/srv/lab-informatika/data/lab.db
UPLOAD_DIR=/srv/lab-informatika/data/uploads
MAX_UPLOAD_MB=25
```

Pasang dependensi, siapkan database, lalu build — **urutannya penting**, karena halaman
katalog dibuat dari isi database saat build:

```bash
bun install --frozen-lockfile
bun run db:setup     # membuat tabel + materi & catatan contoh bila masih kosong
bun run build
exit                 # kembali ke user biasa
```

> Build butuh internet (unduh paket & font Google yang lalu disimpan lokal).
> Setelah ter-build, portal berjalan **100% offline** di LAN.

Materi contoh boleh dihapus atau diubah nanti lewat `/admin/materi`.

## 4. Service systemd

`/etc/systemd/system/lab-informatika.service`:

```ini
[Unit]
Description=Portal Lab Informatika SMP St. Hilarius
After=network.target

[Service]
Type=simple
User=labweb
Group=labweb
WorkingDirectory=/srv/lab-informatika
Environment=NODE_ENV=production
ExecStart=/usr/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
Restart=on-failure
RestartSec=5

# Pengamanan: aplikasi hanya boleh menulis ke data/ dan cache build
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/lab-informatika/data /srv/lab-informatika/.next

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lab-informatika
systemctl status lab-informatika
curl -I http://127.0.0.1:3000      # harus HTTP/1.1 200
```

`-H 127.0.0.1` membuat Next.js hanya bisa diakses lewat nginx, bukan langsung dari LAN.
`.env.local` dibaca otomatis dari `WorkingDirectory`.

## 5. Sertifikat self-signed
<!-- Sertifikat modern **wajib punya SAN** (bukan hanya CN), kalau tidak browser tetap menolak
walaupun sudah dipercaya. Masukkan nama host *dan* IP yang dipakai siswa:

```bash
sudo openssl req -x509 -newkey rsa:2048 -sha256 -days 3650 -nodes \
  -keyout /etc/ssl/private/lab-informatika.key \
  -out /etc/ssl/certs/lab-informatika.crt \
  -subj "/CN=hilarius.com" \
  -addext "subjectAltName=DNS:hilarius.com,IP:10.10.10.11"
sudo chmod 600 /etc/ssl/private/lab-informatika.key

Agar PC lab tidak menampilkan peringatan, pasang `lab-informatika.crt` (bukan `.key`!)
sebagai *Trusted Root* di tiap PC Windows (Command Prompt sebagai Administrator):

Chrome/Edge langsung memakai penyimpanan sertifikat Windows. Nama `hilarius.com` perlu
didaftarkan di DNS router, atau cukup akses lewat `https://10.10.10.11`.
```bat
certutil -addstore -f Root lab-informatika.crt
```
``` -->

## langkah ini saya matikan karena saya coba sendiri menggunakan selfsigned yang saya pelajari di sekolah tolong perhatikan apakah langkah saya keliru dengan workflow nya atau tidak
mkdir /CAroot
cd /CAroot
openssl genrsa -aes256 -out ca.key 2048
openssl req -new -key ca.key -sha256 -out ca.csr
nano ca.txt
  basicConstraints = critical,CA:TRUE
  keyUsage = critical,cRLSign,keyCertSign
openssl x509 -req -in ca.csr -key ca.key -extfile ca.txt -sha256 -days 7200 -out cacert.pem

openssl genrsa -out lab-informatika.key 2048
openssl req -new -key lab-informatika.key -out lab-informatika.csr
nano lab-informatika.txt
  authorityKeyIdentifier = keyid,issuer
  basicConstraints = CA:FALSE
  keyUsage = digitalSignature,nonRepudiation,dataEncipherment,keyEncipherment
  subjectAltname = @alt_names

  [alt_names]
  DNS.1 = hilarius.com

openssl x509 -req -in lab-informatika.csr -CA cacert.pem -CAkey ca.key -CAcreateserial -extfile lab-informatika.txt -sha256 -days 7200 -out lab-informatika.crt





## 6. nginx  DAN BIND9(BIND9 SAYA MODIFIKASI SENDIRI TIDAK ADA DI SARAN AWAL)

`/etc/nginx/sites-available/lab-informatika`:

```nginx
server {
    listen 80;
    server_name hilarius.com 10.10.10.11;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name hilarius.com 10.10.10.11;

    ssl_certificate     /etc/ssl/certs/lab-informatika.crt;
    ssl_certificate_key /etc/ssl/private/lab-informatika.key;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNull:!MD5;

    # Unggahan file praktikum: sedikit di atas MAX_UPLOAD_MB
    client_max_body_size 30m;

    # File statis hasil build (nama file sudah ber-hash → aman di-cache lama)
    location /_next/static/ {
        alias /srv/lab-informatika/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        # Server Action (simpan materi, kirim catatan) mencocokkan header Origin dengan host ini.
        # $http_host ikut membawa port bila nginx tidak di 443.
        proxy_set_header Host              $http_host;
        proxy_set_header X-Forwarded-Host  $http_host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP         $remote_addr;

        # Halaman dikirim bertahap (streaming); buffering membuatnya terasa lambat
        proxy_buffering off;
        proxy_read_timeout 120s;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/lab-informatika /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

User `www-data` perlu bisa membaca `.next/static` untuk blok `alias` di atas:

```bash
sudo chmod o+x /srv/lab-informatika
sudo chmod -R o+rX /srv/lab-informatika/.next/static
```
## BIND9(SENDIRI) 
cd /etc/bind
nano named.conf.local 
  zone "hilarius.com" {
    type master;
    file "/etc/bind/db.hilarius";
  };
  zone "10.10.10.in-addr.arpa" {
    type master;
    file "/etc/bind/db.11";
  };
nano db.hilarius
  $TTL 1D
  @ IN  SOA hilarius.com. admin.hilarius.com. (
    1 1H 1D 1H 1D
  )
  @ IN  NS  hilarius.com.
  @ IN  A  10.10.10.11
nano db.11
  $TTL 1D
  @ IN  SOA hilarius.com. admin.hilarius.com. (
    1 1H 1D 1H 1D
  )
  @ IN  NS  hilarius.com.
  @ IN  PTR 11
nano named.conf.options
  acl "trusted" {
    127.0.0.0/8;
    10.10.10.10; ##alamat server pc host yg jalankan debian vm
    10.10.10.11; ##alamat debian vm
  };
  options {
    file "/var/cache/bind"
    recursion yes;
    allow-recursion {trusted;};
    allow-queery {any;};
    forwarders { 8.8.8.8; };
    dnssec-validation {no;};
    listen-on {any;};
    listen-on-v6 {any;};
  };
##
(Atau hapus blok `location /_next/static/` — Next.js juga bisa melayaninya sendiri.)

File praktikum (`/berkas/...`) sengaja tetap lewat Next.js: aplikasi memastikan file selalu
diunduh (bukan dibuka di browser) dan memakai nama aslinya.

Bila memakai firewall: `sudo ufw allow 'Nginx Full'`. Port 3000 tidak perlu dibuka.


## SAYA BELUM MELAKUKAN LANGKAH DIBAWAH INI KARENA BELUM MERASA BUTUH
## 7. Backup SQLite & file unggahan

`/usr/local/bin/backup-lab-informatika`:

```sh
#!/bin/sh
set -eu
SRC=/srv/lab-informatika/data
DEST=/var/backups/lab-informatika
STAMP=$(date +%Y-%m-%d_%H%M)

mkdir -p "$DEST/db" "$DEST/uploads"
# .backup aman dijalankan saat aplikasi sedang berjalan
sqlite3 "$SRC/lab.db" ".backup '$DEST/db/lab-$STAMP.db'"
# file unggahan: cermin incremental
[ -d "$SRC/uploads" ] && rsync -a "$SRC/uploads/" "$DEST/uploads/"
# simpan database 30 hari terakhir
find "$DEST/db" -name 'lab-*.db' -mtime +30 -delete
```

```bash
sudo chmod +x /usr/local/bin/backup-lab-informatika
echo '30 15 * * 1-5 root /usr/local/bin/backup-lab-informatika' | sudo tee /etc/cron.d/lab-informatika
sudo /usr/local/bin/backup-lab-informatika && ls /var/backups/lab-informatika/db
```

Sesekali salin `/var/backups/lab-informatika` ke flashdisk/NAS — backup di disk yang sama
tidak menolong bila disknya rusak.

**Memulihkan:**

```bash
sudo systemctl stop lab-informatika
sudo cp /var/backups/lab-informatika/db/lab-2026-12-03_1530.db /srv/lab-informatika/data/lab.db
sudo rsync -a /var/backups/lab-informatika/uploads/ /srv/lab-informatika/data/uploads/
sudo chown -R labweb:labweb /srv/lab-informatika/data
sudo systemctl start lab-informatika
```

## 8. Memperbarui aplikasi

```bash
sudo /usr/local/bin/backup-lab-informatika      # selalu backup dulu
sudo -u labweb -i
cd /srv/lab-informatika
git pull
bun install --frozen-lockfile
bun run build
exit
sudo systemctl restart lab-informatika
```

Perubahan struktur database (migrasi di folder `drizzle/`) dijalankan otomatis saat aplikasi
pertama kali membuka database setelah restart. Lakukan pembaruan di luar jam praktikum —
selama `build` berjalan, situs yang sedang hidup bisa sesaat error.

## 9. Kalau ada masalah

| Gejala | Penyebab umum |
| --- | --- |
| Login admin berhasil tapi kembali ke form login | `ADMIN_COOKIE_SECURE=true` tetapi dibuka lewat `http://`. Buka lewat `https://`, atau set `false` bila memang tanpa https. |
| Simpan materi / kirim catatan gagal, log berisi *Invalid Server Actions request* | Header `Host`/`X-Forwarded-Host` tidak diteruskan nginx (lihat blok `location /`). |
| Unggah file gagal "file terlalu besar" | `client_max_body_size` di nginx lebih kecil dari `MAX_UPLOAD_MB`. |
| Halaman baru tampil setelah semuanya selesai dimuat | `proxy_buffering off;` belum dipasang. |
| `SQLITE_READONLY` / `EACCES` di log | Folder `data/` bukan milik `labweb`: `sudo chown -R labweb:labweb /srv/lab-informatika/data`. |
| Browser tetap memperingatkan sertifikat | Sertifikat tanpa SAN, atau nama/IP yang diketik tidak ada di SAN. |

Log aplikasi: `journalctl -u lab-informatika -f` · Log nginx: `/var/log/nginx/error.log`.
