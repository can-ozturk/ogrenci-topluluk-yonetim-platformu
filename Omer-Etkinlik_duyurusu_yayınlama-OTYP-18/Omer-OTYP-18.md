# OTYP-18: Etkinlik Duyurusu Yayınlama

## 1. Tanım
Bir topluluk yöneticisi olarak, üyelerin etkinlikten haberdar olması için etkinlik duyurusu yayınlamak istiyorum.

## 2. Kabul Kriterleri
- **AC-01 (Zorunlu Alanlar):** Yönetici, yeni etkinlik duyurusu oluştururken kapak görseli ve açıklama metni alanlarını eksiksiz girmelidir.
- **AC-02 (Kapak Görseli Geçerliliği):** Duyuruya yüklenecek kapak görseli yalnızca desteklenen görüntü formatlarını (JPG, PNG, WEBP) ve belirlenen dosya boyutu sınırını kabul etmeli; geçersiz format, boyut aşımı veya bozuk dosya yüklemeleri engellenmelidir.
- **AC-03 (Duyurunun Yayınlanması ve Üye Akışına Düşmesi):** Zorunlu alanlar eksiksiz ve geçerli bilgilerle doldurulup yayınlandığında duyuru; ilgili topluluk bilgisiyle birlikte veritabanına kaydedilmeli ve otomatik olarak üye ana sayfasındaki akışa (feed) düşmelidir.
- **AC-04 (Hata ve Uyarı Bildirimleri):** Kapak görseli veya açıklama metni alanlarından herhangi birinin eksik bırakılması ya da geçersiz görsel yüklenmesi durumlarında işlem engellenmeli; ilgili alanların altında spesifik hata mesajları gösterilmelidir.
- **AC-05 (Yetkilendirme):** Etkinlik duyurusu oluşturma sayfasına ve duyuru yayınlama işlevine yalnızca ilgili toplulukta yönetim yetkisine sahip kullanıcılar erişebilmelidir. Yetkisiz kullanıcılara "Yetkiniz yok" uyarısı gösterilmelidir.

## 3. Test Senaryoları

### Senaryo 1: Etkinlik Duyurusunun Başarıyla Yayınlanması ve Üye Akışına Düşmesi
- **Given (Önkoşul):** Kullanıcı, ilgili toplulukta yönetici yetkisiyle sisteme giriş yapmıştır ve "Yeni Etkinlik Duyurusu Oluştur" sayfasındadır.
- **When (Eylem):** Yönetici; geçerli bir kapak görseli yükler, etkinlik açıklama metnini eksiksiz girer ve "Yayınla" butonuna tıklar.
- **Then (Sonuç):** Duyuru başarıyla oluşturulur, kullanıcıya başarı bildirimi gösterilir ve yayınlanan duyuru üye ana sayfasındaki akışta listelenir.

### Senaryo 2: Zorunlu Alanların Eksik Bırakılması
- **Given (Önkoşul):** Yönetici "Yeni Etkinlik Duyurusu Oluştur" sayfasındadır.
- **When (Eylem):** Yönetici; kapak görseli veya açıklama metni alanlarından en az birini boş bırakarak duyuruyu yayınlamayı dener.
- **Then (Sonuç):** Sistem yayınlama işlemini engeller, duyuru kaydedilmez, üye ana sayfasındaki akışa düşmez ve boş bırakılan her alan için "Bu alanın doldurulması zorunludur" uyarısı gösterilir.

### Senaryo 3: Geçersiz Kapak Görseli Formatı Yüklenmesi
- **Given (Önkoşul):** Yönetici "Yeni Etkinlik Duyurusu Oluştur" sayfasındadır ve açıklama metnini yazmıştır.
- **When (Eylem):** Yönetici, kapak görseli alanına desteklenmeyen bir dosya türü (ör. PDF, TXT, EXE) yükleyerek duyuruyu yayınlamayı dener.
- **Then (Sonuç):** Sistem yüklemeyi ve kaydı engeller; görsel alanının altında "Lütfen yalnızca geçerli bir görsel formatı (JPG, PNG, WEBP) yükleyiniz" uyarısı gösterilir.

### Senaryo 4: Yetkisiz Erişim Kontrolü
- **Given (Önkoşul):** Kullanıcı sisteme normal üye veya yetkisiz bir hesapla giriş yapmıştır.
- **When (Eylem):** Kullanıcı doğrudan URL üzerinden "Yeni Etkinlik Duyurusu Oluştur" bağlantısına erişmeyi veya duyuru yayınlama isteği (API/Form) göndermeyi dener.
- **Then (Sonuç):** Sistem işlemi engeller, kullanıcıya "Yetkiniz yok" uyarısı gösterir ve herhangi bir duyuru kaydı oluşturulmaz.