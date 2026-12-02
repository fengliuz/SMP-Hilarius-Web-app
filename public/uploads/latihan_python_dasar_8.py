# Starter Script Latihan Python Dasar - Kelas 8
# Lab Informatika SMP Santo Hilarius Parittiga

# Latihan 1: Input & Hitung Luas Persegi Panjang
nama = input("Masukkan nama kamu: ")
panjang = int(input("Masukkan panjang (cm): "))
lebar = int(input("Masukkan lebar (cm): "))
luas = panjang * lebar
print(f"Halo {nama}, luas persegi panjang adalah {luas} cm2.")

# Latihan 2: Percabangan Predikat Nilai
nilai = int(input("Masukkan nilai praktikum (0-100): "))
if nilai >= 90:
    print("Predikat: Sangat Baik")
elif nilai >= 75:
    print("Predikat: Baik (Tuntas)")
else:
    print("Predikat: Perlu Latihan Tambahan")

# Latihan 3: Perulangan Tabel Perkalian
angka = int(input("Ingin lihat perkalian angka berapa? "))
for i in range(1, 11):
    print(f"{angka} x {i} = {angka * i}")
