import os
from datetime import datetime


class Kullanici:
    def __init__(self, ad_soyad: str, rol: str, topluluk: str):
        self.ad_soyad = ad_soyad
        self.rol = rol  # "yonetici" veya "uye"
        self.topluluk = topluluk


class Duyuru:
    def __init__(
        self,
        duyuru_id: int,
        topluluk: str,
        yayinlayan: str,
        kapak_gorseli: str,
        aciklama: str,
    ):
        self.id = duyuru_id
        self.topluluk = topluluk
        self.yayinlayan = yayinlayan
        self.kapak_gorseli = kapak_gorseli
        self.aciklama = aciklama
        self.tarih = datetime.now().strftime("%d.%m.%Y %H:%M")

    def akis_karti_goster(self) -> str:
        return (
            f"\n{'=' * 45}\n"
            f"[{self.topluluk}] • {self.tarih}\n"
            f"Yayınlayan: {self.yayinlayan}\n"
            f"Kapak Görseli: {self.kapak_gorseli}\n"
            f"{'-' * 45}\n"
            f"{self.aciklama}\n"
            f"{'=' * 45}"
        )


class DuyuruOlusturucu:
    IZINLI_FORMATLAR = (".jpg", ".jpeg", ".png", ".webp")
    MAKS_BOYUT_MB = 5.0

    def __init__(self, aktif_kullanici: Kullanici):
        self.kullanici = aktif_kullanici
        self.uye_akisi: list[Duyuru] = []

    def yetki_kontrol(self) -> bool:
        # AC-05: Sadece topluluk yöneticisi erişebilir
        return self.kullanici.rol == "yonetici"

    def alanlari_dogrula(
        self, kapak_gorseli: str, aciklama: str, dosya_boyutu_mb: float
    ) -> dict[str, str]:
        hatalar = {}

        # AC-01 & AC-04: Zorunlu alan kontrolleri
        if not kapak_gorseli or not kapak_gorseli.strip():
            hatalar["kapak_gorseli"] = "Bu alanın doldurulması zorunludur."
        else:
            # AC-02: Görsel formatı ve boyut kontrolü
            uzanti = os.path.splitext(kapak_gorseli.strip())[1].lower()
            if uzanti not in self.IZINLI_FORMATLAR:
                hatalar["kapak_gorseli"] = (
                    "Lütfen yalnızca geçerli bir görsel formatı (JPG, PNG, WEBP) yükleyiniz."
                )
            elif dosya_boyutu_mb <= 0 or dosya_boyutu_mb > self.MAKS_BOYUT_MB:
                hatalar["kapak_gorseli"] = (
                    f"Görsel boyutu 0 MB'dan büyük ve en fazla {self.MAKS_BOYUT_MB} MB olmalıdır."
                )

        if not aciklama or not aciklama.strip():
            hatalar["aciklama"] = "Bu alanın doldurulması zorunludur."

        return hatalar

    def duyuru_olustur(
        self, kapak_gorseli: str, aciklama: str, dosya_boyutu_mb: float = 1.0
    ) -> Duyuru:
        if not self.yetki_kontrol():
            raise PermissionError("Yetkiniz yok")

        hatalar = self.alanlari_dogrula(kapak_gorseli, aciklama, dosya_boyutu_mb)
        if hatalar:
            raise ValueError(hatalar)

        # AC-03: Duyuruyu kaydet ve üye ana sayfası akışının en üstüne ekle
        yeni_duyuru = Duyuru(
            duyuru_id=len(self.uye_akisi) + 1,
            topluluk=self.kullanici.topluluk,
            yayinlayan=self.kullanici.ad_soyad,
            kapak_gorseli=kapak_gorseli.strip(),
            aciklama=aciklama.strip(),
        )
        self.uye_akisi.insert(0, yeni_duyuru)
        return yeni_duyuru

    def ekrani_baslat(self):
        print("\n--- YENİ ETKİNLİK DUYURUSU OLUŞTUR ---")

        # AC-05: Sayfaya girişte yetki denetimi
        if not self.yetki_kontrol():
            print("Hata: Yetkiniz yok. Bu sayfaya yalnızca topluluk yöneticileri erişebilir.")
            return

        while True:
            kapak = input("Kapak Görseli Dosya Adı (örn. etkinlik.png): ")
            try:
                boyut_girdisi = input("Dosya Boyutu MB (varsayılan 1.0): ").strip()
                boyut = float(boyut_girdisi) if boyut_girdisi else 1.0
            except ValueError:
                boyut = -1.0

            aciklama = input("Etkinlik Açıklama Metni: ")

            try:
                olusturulan = self.duyuru_olustur(kapak, aciklama, boyut)
                print("\nBaşarılı: Etkinlik duyurusu yayınlandı ve üye akışına eklendi.")
                print("\n--- ÜYE ANA SAYFA AKIŞI ÖNİZLEMESİ ---")
                print(olusturulan.akis_karti_goster())
                break
            except ValueError as err:
                print("\nDuyuru yayınlanamadı. Lütfen aşağıdaki hataları düzeltin:")
                for alan, mesaj in err.args[0].items():
                    print(f" - [{alan}]: {mesaj}")
                print("Tekrar deneyiniz...\n")


if __name__ == "__main__":
    yonetici = Kullanici(
        ad_soyad="Ömer Can Çolak",
        rol="yonetici",
        topluluk="Yönetim Bilişim Sistemleri Topluluğu",
    )

    olusturucu = DuyuruOlusturucu(yonetici)
    olusturucu.ekrani_baslat()