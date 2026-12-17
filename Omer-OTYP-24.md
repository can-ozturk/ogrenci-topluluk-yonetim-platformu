# OTYP-24: Kullanıcı Rol Atama ve Yetkilendirme

## 1. Tanım

Bir admin olarak, herkesin sadece yetkili olduğu işlemleri yapması için kullanıcılara rol atamak (Öğrenci Üye, Topluluk Yöneticisi, Muhasebe Sorumlusu) istiyorum.

## 2. Kabul Kriterleri

* **AC-01 (Rol Seçenekleri ve Atama):** Admin, admin paneli üzerinden sistemde kayıtlı her kullanıcıya yalnızca tanımlı olan `"Öğrenci Üye"`, `"Topluluk Yöneticisi"` veya `"Muhasebe Sorumlusu"` rollerinden birini atayabilmeli veya mevcut rolünü güncelleyebilmelidir.

* **AC-02 (Rol Geçerliliği ve Zorunluluk):** Rol atama işleminde kullanıcı seçimi ve rol seçimi alanları zorunlu olmalı; sistemde tanımlı olmayan geçersiz rol değerleri veya boş gönderimler engellenmelidir.

* **AC-03 (Rol Değişikliğinin Kaydedilmesi ve Devreye Girmesi):** Admin tarafından kaydedilen rol değişikliği veritabanında güncellenmeli ve ilgili kullanıcının bir sonraki oturum açışında anında devreye girerek kullanıcının yalnızca yeni rolüne ait sayfa ve işlemlere erişmesini sağlamalıdır.

* **AC-04 (Hata ve Uyarı Bildirimleri):** Kullanıcı veya rol seçiminin boş bırakılması ya da geçersiz bir rol değeri gönderilmesi durumlarında işlem engellenmeli; ilgili alanların altında spesifik hata mesajları gösterilmelidir.

* **AC-05 (Yetkilendirme):** Admin paneline ve rol atama işlevine yalnızca `"Admin"` yetkisine sahip kullanıcılar erişebilmelidir. Admin dışındaki rollere sahip kullanıcılara `"Yetkiniz yok"` uyarısı gösterilmelidir.

## 3. Test Senaryoları

### Senaryo 1: Kullanıcıya Başarıyla Rol Atanması ve Yeni Oturumda Devreye Girmesi

* **Given (Önkoşul):** Kullanıcı, sisteme `"Admin"` yetkisiyle giriş yapmıştır ve Admin Panelindeki "Kullanıcı Rol Yönetimi" sayfasındadır.

* **When (Eylem):** Admin; listeden bir kullanıcı seçer, rol alanından `"Topluluk Yöneticisi"` (veya `"Öğrenci Üye"` / `"Muhasebe Sorumlusu"`) rolünü işaretleyip `"Kaydet"` butonuna tıklar.

* **Then (Sonuç):** Rol değişikliği başarıyla kaydedilir, admine başarı bildirimi gösterilir ve ilgili kullanıcı bir sonraki oturum açışında anında yeni rolünün yetkileriyle sisteme erişir.

### Senaryo 2: Zorunlu Alanların Eksik Bırakılması

* **Given (Önkoşul):** Admin, "Kullanıcı Rol Yönetimi" sayfasındadır.

* **When (Eylem):** Admin; hedef kullanıcı veya atanacak rol alanlarından birini seçmeden `"Kaydet"` butonuna tıklamayı dener.

* **Then (Sonuç):** Sistem kayıt işlemini engeller, kullanıcının mevcut rolü değişmez ve boş bırakılan alanın altında `"Bu alanın doldurulması zorunludur"` uyarısı gösterilir.

### Senaryo 3: Geçersiz Rol Değeri Gönderilmesi

* **Given (Önkoşul):** Admin, "Kullanıcı Rol Yönetimi" sayfasındadır ve bir kullanıcı seçmiştir.

* **When (Eylem):** Admin (veya API isteği üzerinden), sistemde tanımlı üç rol (`"Öğrenci Üye"`, `"Topluluk Yöneticisi"`, `"Muhasebe Sorumlusu"`) dışında geçersiz bir rol değeri göndererek kaydetmeyi dener.

* **Then (Sonuç):** Sistem işlemi reddeder, veritabanında güncelleme yapmaz ve `"Lütfen geçerli bir rol seçiniz"` hata mesajı gösterir.

### Senaryo 4: Yetkisiz Erişim Kontrolü

* **Given (Önkoşul):** Kullanıcı sisteme `"Öğrenci Üye"`, `"Topluluk Yöneticisi"` veya `"Muhasebe Sorumlusu"` rolüyle giriş yapmıştır.

* **When (Eylem):** Kullanıcı doğrudan URL üzerinden Admin Paneli rol atama sayfasına erişmeyi veya rol değiştirme isteği (API/Form) göndermeyi dener.

* **Then (Sonuç):** Sistem erişimi ve işlemi engeller, kullanıcıya `"Yetkiniz yok"` uyarısı gösterir ve hiçbir kullanıcının rolü değiştirilmez.
