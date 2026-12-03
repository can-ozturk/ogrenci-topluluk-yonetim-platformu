OTYP-23: Öğrenci Üye Giriş ve Çıkış İşlemleri

1. Tanım (User Story)
Bir Öğrenci Üye olarak,  
İstiyorum ki e-posta ve şifremle sisteme güvenli bir şekilde giriş yapabileyim ve işim bittiğinde oturumumu sonlandırabileyim,  
Böylece yalnızca kendi hesabıma ait bilgilerle işlem yapabileyim.

---

2. Kabul Kriterleri (Acceptance Criteria)
- AC-01 (Rol Bazlı Yönlendirme: Doğru e-posta ve şifre ile giriş yapıldığında sistem kullanıcıyı rolüne (Öğrenci Üye, Yönetici vb.) uygun ana sayfaya yönlendirmelidir.
- AC-02 (Hatalı Giriş Engeli): E-posta veya şifre yanlış girildiğinde "E-posta veya şifre hatalı" şeklinde açık bir hata mesajı gösterilmeli ve sisteme erişim engellenmelidir.
- AC-03 (Şifre Sıfırlama): "Şifremi Unuttum" bağlantısına tıklanıp kayıtlı e-posta girildiğinde kullanıcının e-posta adresine şifre sıfırlama bağlantısı gönderilmelidir.
- AC-04 (Güvenli Çıkış & Önbellek Kontrolü): Çıkış yapıldığında oturum (session/token) tamamen sonlandırılmalı; tarayıcıda geri tuşuna basılsa dahi yetkili sayfalara tekrar erişilememeli ve giriş ekranına yönlendirilmelidir.

---

3. Test Senaryoları (Given - When - Then)

Senaryo 1: Başarılı Giriş ve Yönlendirme
- Given (Önkoşul): Kayıtlı bir öğrenci üye giriş ekranındadır.
- When (Eylem): Geçerli e-posta adresini ve doğru şifresini girip "Giriş Yap" butonuna basar.
- Then (Sonuç): Sistem kimlik doğrulamasını tamamlar ve kullanıcıyı öğrenci paneline yönlendirir.

Senaryo 2: Hatalı Şifre ile Giriş Denemesi
- Given (Önkoşul): Kullanıcı giriş ekranındadır.
- When (Eylem): Kayıtlı bir e-posta adresi ile hatalı bir şifre girip "Giriş Yap" butonuna basar.
- Then (Sonuç): Sistem girişi reddeder ve ekranda "E-posta veya şifre hatalı" uyarısını gösterir.

Senaryo 3: Şifre Sıfırlama Talebi
- Given (Önkoşul): Kullanıcı giriş ekranındadır.
- When (Eylem): "Şifremi Unuttum" seçeneğine tıklar, kayıtlı e-postasını yazar ve "Sıfırlama Linki Gönder" butonuna basar.
- Then (Sonuç): Sistem ilgili e-posta adresine şifre yenileme bağlantısını gönderir ve bilgilendirme mesajı verir.

Senaryo 4: Çıkış Yapma ve Geri Tuşu Güvenliği
- Given (Önkoşul): Kullanıcı sisteme giriş yapmış ve panel içerisindedir.
- When (Eylem): "Çıkış Yap" butonuna basar ve ardından tarayıcının "Geri" tuşuna tıklar.
- Then (Sonuç): Oturum sonlandığı için önceki sayfa açılmaz, sistem kullanıcıyı otomatik olarak giriş ekranına yönlendirir.
