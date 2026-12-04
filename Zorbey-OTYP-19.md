OTYP-19: Etkinlik Geri Bildirim ve Puanlama

1. Tanım (User Story)
Bir Öğrenci Üye olarak,  
İstiyorum ki katıldığım etkinlikler için 1-5 arası yıldız puanı verip yorum yapabileyim,  
Böylece gelecekteki etkinliklerin kalitesinin artırılmasına ve iyileştirilmesine katkı sağlayabileyim.

---

2. Kabul Kriterleri (Acceptance Criteria)
- AC-01 (Katılım Doğrulama): Değerlendirme ve puanlama ekranı, yalnızca ilgili etkinliğin yoklama listesinde statüsü "Katıldı" olarak işaretlenen üyelere açık olmalıdır. Katılmayan veya yoklamada görünmeyen üyeler form gönderememelidir.
- AC-02 (Puanlama ve Yorum Alanı): Geri bildirim formunda 1 ile 5 arasında zorunlu yıldız puanlama seçimi ve metin tabanlı yorum alanı yer almalıdır.
- AC-03 (Mükerrer Değerlendirme Engeli): Bir öğrenci üye, katıldığı aynı etkinlik için yalnızca bir kez değerlendirme gönderebilmelidir; ikinci kez gönderim engellenmelidir.
- AC-04 (Kayıt ve Bildirim): Form eksiksiz gönderildiğinde puan ve yorum ilgili etkinliğin veritabanı kaydına işlenmeli ve kullanıcıya "Geri bildiriminiz başarıyla kaydedildi" mesajı gösterilmelidir.

---

3. Test Senaryoları (Given - When - Then)

Senaryo 1: Katılımcının Başarıyla Puan ve Yorum Göndermesi
- Given (Önkoşul): Öğrenci üye giriş yapmıştır ve tamamlanan bir etkinliğin yoklamasında "Katıldı" olarak işaretlenmiştir.
- When (Eylem): Etkinlik detay sayfasındaki "Değerlendir" butonuna tıklar, 5 yıldız seçer, yorum alanına görüşünü yazar ve "Gönder" butonuna basar.
- Then (Sonuç): Sistem değerlendirmeyi veritabanına kaydeder ve ekranda "Geri bildiriminiz başarıyla kaydedildi" uyarısını gösterir.

Senaryo 2: Etkinliğe Katılmayan Üyenin Erişim Engeli
- Given (Önkoşul): Öğrenci üye sisteme giriş yapmıştır ancak ilgili etkinliğin yoklamasında "Katıldı" kaydı bulunmamaktadır.
- When (Eylem): Etkinlik sayfasını açıp değerlendirme yapmaya çalışır.
- Then (Sonuç): Sistem değerlendirme formunu pasif hale getirir (veya gizler) ve "Yalnızca etkinliğe katılım sağlayan üyeler değerlendirme yapabilir" uyarısı gösterir.

Senaryo 3: Yıldız Puanı Seçilmeden Gönderim Engeli (Hata Durumu)
- Given (Önkoşul): Etkinliğe katılan üye geri bildirim formunu açmıştır.
- When (Eylem): Yıldız puanlaması seçmeden sadece yorum yazıp "Gönder" butonuna basar.
- Then (Sonuç): Sistem formu göndermez ve "Lütfen 1 ile 5 arasında bir puan seçiniz" uyarısı verir.

Senaryo 4: Aynı Etkinliğe İkinci Kez Değerlendirme Engeli
- Given (Önkoşul): Öğrenci üye ilgili etkinlik için daha önce değerlendirme göndermiştir.
- When (Eylem): Etkinlik sayfasına tekrar girip yeni bir puan/yorum göndermeye çalışır.
- Then (Sonuç): Sistem önceki değerlendirmeyi gösterir ve yeni bir form gönderimine izin vermez.
