# OTYP-7: Online Üyelik Başvurusu Yapma

## 1. Tanım
Bir öğrenci olarak, istiyorum ki sistem üzerinden çevrim içi üyelik başvurusu yapabileyim, böylece topluluğa katılmak için fiziksel başvuru sürecine bağlı kalmadan istediğim zaman ve yerden başvurumu iletebileyim.

## 2. Kabul Kriterleri
- **AC-01 (Başvuru Formuna Erişim & Zorunlu Alanlar):** Öğrenci giriş sayfasından "Kayıt Ol" ekranına erişebilmeli; Ad, Soyad, Öğrenci Numarası, Bölüm, Kullanıcı Adı, E-posta, Şifre ve Şifre Tekrarı alanlarını eksiksiz doldurabilmelidir.
- **AC-02 (Alan Doğrulama Kuralları):** Ad ve soyad yalnızca harflerden, öğrenci numarası 6-12 haneli rakamlardan, kullanıcı adı 3-20 karakterden (küçük harf, rakam ve alt çizgi), şifre ise en az 8 karakter (en az 1 harf ve 1 rakam) olacak şekilde doğrulanmalı; hatalı girişlerde alan bazlı uyarı verilmelidir.
- **AC-03 (KVKK ve Açık Rıza Onayı):** Başvuru gönderilmeden önce aydınlatma metni ve kullanım koşullarına ilişkin açık rıza kutusunun işaretlenmesi zorunlu olmalıdır.
- **AC-04 (Tekillik Kontrolü):** Sistemde aktif veya beklemede kaydı bulunan aynı öğrenci numarası, kullanıcı adı ya da e-posta adresi ile mükerrer başvuru oluşturulması engellenmelidir.
- **AC-05 (Kayıt Durumu ve Giriş Engeli):** Başvuru başarıyla tamamlandığında adayın üyelik statüsü "Beklemede" (`pending`) olarak kaydedilmeli, kullanıcıya başvurunun alındığı bilgisi gösterilmeli ve yönetici onayı gerçekleşene kadar üye paneline girişi engellenmelidir.

## 3. Test Senaryoları

### Senaryo 1: Geçerli Bilgilerle Başvurunun Başarıyla Tamamlanması
- **Given (Önkoşul):** Öğrenci kayıt formunu açmıştır ve sistemde kayıtlı olmayan geçerli kişisel/hesap bilgilerini girmiştir.
- **When (Eylem):** Açık rıza onay kutusunu işaretleyip "Kayıt Ol" (Başvuruyu Gönder) butonuna basar.
- **Then (Sonuç):** Başvuru "Beklemede" (`pending`) statüsüyle sisteme kaydedilir ve ekranda "Başvurunuz alındı, yönetici onayından sonra giriş yapabileceksiniz" bildirimi gösterilir.

### Senaryo 2: Mükerrer Öğrenci Numarası veya Kullanıcı Adıyla Başvuru Engeli (Hata Durumu)
- **Given (Önkoşul):** Sistemde `202412345` öğrenci numarasıyla aktif veya onay bekleyen bir kayıt bulunmaktadır.
- **When (Eylem):** Öğrenci aynı öğrenci numarasıyla formu doldurup göndermeye çalışır.
- **Then (Sonuç):** Sistem başvuruyu oluşturmaz ve ilgili alanda "Bu öğrenci numarasıyla daha önce başvuru yapılmış" hata mesajını gösterir.

### Senaryo 3: Onay Bekleyen Adayın Sisteme Giriş Denemesi
- **Given (Önkoşul):** Öğrencinin başvurusu tamamlanmış ancak henüz yönetici tarafından onaylanmamış (`pending`) durumdadır.
- **When (Eylem):** Öğrenci doğru e-posta ve şifre bilgileriyle giriş yapmayı dener.
- **Then (Sonuç):** Sistem üye paneline erişimi engeller ve başvurunun halen yönetici onayı beklediğine dair bilgilendirme mesajı gösterir.