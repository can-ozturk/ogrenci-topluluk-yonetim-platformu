# OTYP-16: Üyelikten Ayrılma Talebi

## 1. Tanım
Bir öğrenci üye olarak, istiyorum ki istediğim zaman topluluktan ayrılma talebi gönderebileyim, onaylanmadan önce talebimi geri çekebileyim ve talebim yönetici tarafından incelenerek sonuçlandırılsın; böylece toplulukla olan üyelik ilişkimi güvenli, izlenebilir ve kendi irademle sonlandırabileyim.

## 2. Kabul Kriterleri
- **AC-01 (Ayrılma Talebi Oluşturma):** Yalnızca durumu "Approved" (Onaylı) olan bir öğrenci üye, "Hesap Ayarları" bölümündeki "Üyelik İşlemleri" kartından isteğe bağlı gerekçe girerek ve onay diyaloğunu doğrulayarak ayrılma talebi gönderebilmelidir. Talep "Pending" (Beklemede) olarak kaydedilmeli, üye panelinde talep tarihi ve durumu görüntülenmelidir.
- **AC-02 (Yinelenen Talep Engeli):** Üyenin halihazırda "Pending" durumunda aktif bir ayrılma talebi varsa, sistem yeni bir talep oluşturulmasını engellemeli ve mevcut talebin onay beklediğini bildirmelidir.
- **AC-03 (Talebi Geri Çekme):** Üye, ayrılma talebi henüz yönetici tarafından sonuçlandırılmadan önce ("Pending" durumundayken) talebini geri çekebilmelidir. Geri çekilen talep "Cancelled" (İptal Edildi) durumuna geçmeli, üye "Approved" olarak paneli kullanmaya devam edebilmeli ve dilerse yeniden talep oluşturabilmelidir.
- **AC-04 (Yönetici Listeleme ve Onaylama):** "Üyelik Yönetimi" yetkisine sahip yönetici, bekleyen ayrılma taleplerini listeleyebilmeli ve onaylayabilmelidir. Talep onaylandığında üyenin durumu "Left" (Ayrıldı) olarak güncellenmeli, kullanıcı adı ile öğrenci numarası rezervasyonları serbest bırakılmalı ve etkinlik yanıtlarındaki kişisel verileri anonimleştirilmelidir.
- **AC-05 (Talebin Reddedilmesi):** Yönetici, bekleyen ayrılma talebini karar notu/gerekçesi belirterek reddedebilmelidir. Ret durumunda talep "Rejected" (Reddedildi) olurken üye "Approved" durumunda kalmalı, ret gerekçesini panelinde görebilmeli ve yeniden talep gönderebilmelidir.
- **AC-06 (Giriş Engeli ve Yetkilendirme):** Durumu "Left" olarak güncellenen üyenin sisteme giriş yapması engellenmeli ve üyeliğinin sona erdiğine dair bilgilendirme mesajı gösterilmelidir. Ayrıca üyeler kendi üyelik durumlarını (`status`) doğrudan değiştirememeli ve başka üyelerin talep kayıtlarına erişememelidir.

## 3. Test Senaryoları

### Senaryo 1: Ayrılma Talebinin Başarıyla Gönderilmesi
- **Given (Önkoşul):** Kullanıcı "Approved" (Onaylı) öğrenci üye rolüyle giriş yapmış ve "Hesap Ayarları" sayfasındadır.
- **When (Eylem):** "Üyelik İşlemleri" alanından ayrılma gerekçesini yazar, "Ayrılma Talebi Gönder" butonuna basar ve açılan onay penceresinde işlemi doğrular.
- **Then (Sonuç):** Sistem "Pending" durumunda ayrılma talebini kaydeder, üye oturumunu hemen kapatmaz ve panelde talebin tarihi ile "Onay bekliyor" bilgisini gösterir.

### Senaryo 2: Bekleyen Ayrılma Talebinin Geri Çekilmesi
- **Given (Önkoşul):** Öğrenci üyenin "Pending" durumunda bekleyen bir ayrılma talebi vardır ve "Hesap Ayarları" sayfasındadır.
- **When (Eylem):** "Talebi Geri Çek" butonuna tıklar ve işlemi onaylar.
- **Then (Sonuç):** Talep durumu "Cancelled" olarak güncellenir, kullanıcının üyeliği "Approved" olarak devam eder ve yeniden talep oluşturma seçeneği aktif hale gelir.

### Senaryo 3: Ayrılma Talebinin Yönetici Tarafından Onaylanması ve Giriş Engeli
- **Given (Önkoşul):** "Üyelik Yönetimi" yetkisine sahip yönetici, üye yönetimi panelindeki "Ayrılma Talepleri" filtresindedir.
- **When (Eylem):** Bekleyen bir talebin yanındaki "Ayrılmayı Onayla" butonuna basar ve doğrulama penceresinde onayı tamamlar.
- **Then (Sonuç):** Üyenin durumu "Left" yapılır, kullanıcı adı ve öğrenci numarası rezervasyonları serbest bırakılır, etkinlik kayıtlarındaki kişisel veriler anonimleştirilir ve üye tekrar giriş yapmaya çalıştığında erişimi engellenerek bilgilendirme mesajı gösterilir.

### Senaryo 4: Yinelenen Ayrılma Talebi Gönderme Engeli (Hata Durumu)
- **Given (Önkoşul):** Öğrenci üyenin halihazırda "Pending" durumunda sonuçlanmamış bir ayrılma talebi bulunmaktadır.
- **When (Eylem):** Üye ikinci kez ayrılma talebi göndermeyi dener.
- **Then (Sonuç):** Sistem yeni talep kaydı oluşturmayı engeller ve kullanıcıya mevcut talebinin değerlendirme aşamasında olduğunu bildirir.