# OTYP-26: Rol Bazlı Sayfa ve İşlem Yetkisi

## Kullanıcı Hikayesi

Bir admin olarak, rollere göre sayfa ve işlem yetkisi tanımlamak istiyorum, yetkisiz erişimi engellemek için.

## Kabul Kriterleri

- **AC-01:** Standart üye, admin ve yönetim sayfalarına erişemez.
- **AC-02:** Yetkisiz URL erişim denemelerinde "403 - Erişim Engellendi" sayfası gösterilir.

## Test Senaryoları

### Senaryo 1: Standart üyenin admin ve yönetim sayfalarına erişememesi (AC-01)

- **Given:** Kullanıcı standart üye rolüyle sisteme giriş yapmıştır.
- **When:** Admin veya yönetim sayfalarına erişmeye çalışır.
- **Then:** Sistem erişime izin vermez ve sayfa içeriği gösterilmez.

### Senaryo 2: Yetkisiz URL erişiminde 403 sayfası (AC-02)

- **Given:** Kullanıcının rolü, erişmek istediği sayfa için yetkili değildir.
- **When:** Tarayıcıya yetkisiz sayfanın URL'sini doğrudan yazar.
- **Then:** Sistem "403 - Erişim Engellendi" sayfasını gösterir.

### Senaryo 3: Yetkili rolün sayfaya erişebilmesi (AC-01)

- **Given:** Kullanıcı admin rolüyle sisteme giriş yapmıştır.
- **When:** Admin veya yönetim sayfasına erişir.
- **Then:** Sayfa normal şekilde açılır.

## Veri Alanları

| Alan | Tür | Açıklama |
|---|---|---|
| rol | String | Kullanıcının rolü (standart üye, admin, yönetim) |
| sayfa | String | Erişilmek istenen sayfa veya URL |
| yetki | Boolean | Rolün ilgili sayfaya veya işleme erişim izni |
| http_durum_kodu | Integer | Yetkisiz erişimde dönen kod (403) |