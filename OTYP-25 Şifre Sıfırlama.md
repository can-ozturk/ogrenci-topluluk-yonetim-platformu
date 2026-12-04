# OTYP-25: Şifre Sıfırlama

**Epic:** OTYP-22 Kullanıcı ve Yetki Yönetimi

## Kullanıcı Hikayesi

Bir öğrenci üye olarak, şifremi e-posta ile sıfırlamak istiyorum, şifremi unutunca hesabıma tekrar erişebilmek için.

## Kabul Kriterleri

- **AC-01:** "Şifremi Unuttum" bağlantısı üzerinden e-posta adresine güvenli sıfırlama linki gönderilir.
- **AC-02:** Sıfırlama bağlantısı 1 saat sonra geçerliliğini yitirir.

## Test Senaryoları (Given-When-Then)

### Senaryo 1: Sıfırlama linkinin gönderilmesi (AC-01)

- **Given:** Öğrenci üye sisteme kayıtlıdır ve şifresini unutmuştur.
- **When:** Giriş ekranında "Şifremi Unuttum" bağlantısına tıklar ve kayıtlı e-posta adresini girer.
- **Then:** Sistem, bu e-posta adresine güvenli bir sıfırlama linki gönderir.

### Senaryo 2: Linkin süresi içinde kullanılması (AC-02)

- **Given:** Öğrenci üyeye sıfırlama linki gönderilmiştir ve üzerinden 1 saatten az süre geçmiştir.
- **When:** Öğrenci linke tıklayıp yeni şifresini belirler.
- **Then:** Şifresi güncellenir ve yeni şifresiyle giriş yapabilir.

### Senaryo 3: Linkin süresinin dolması (AC-02)

- **Given:** Öğrenci üyeye sıfırlama linki gönderilmiştir ve üzerinden 1 saatten fazla süre geçmiştir.
- **When:** Öğrenci linke tıklar.
- **Then:** Sistem linkin geçerliliğini yitirdiğini bildirir ve şifre değiştirmeye izin vermez.

## Veri Alanları

| Alan | Tür | Açıklama |
|---|---|---|
| email | String | Öğrenci üyenin kayıtlı e-posta adresi |
| reset_token | String | Güvenli, tek kullanımlık sıfırlama kodu |
| token_olusturma_zamani | DateTime | Linkin oluşturulduğu zaman |
| token_son_gecerlilik | DateTime | Oluşturma zamanından 1 saat sonrası |
| yeni_sifre | String | Öğrencinin belirlediği yeni şifre (hash'lenerek saklanır) |