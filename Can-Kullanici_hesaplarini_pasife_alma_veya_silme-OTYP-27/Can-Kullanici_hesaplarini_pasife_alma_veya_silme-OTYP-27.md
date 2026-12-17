OTYP-27: Kullanıcı Hesaplarını Pasife Alma veya Silme
1. Tanım
Bir admin olarak, istiyorum ki sistemdeki kullanıcı hesaplarını pasife alabileyim veya silebileyim, böylece topluluktan ya da görevden ayrılan kişilerin sisteme erişimini güvenli bir şekilde kapatabileyim.

2. Kabul Kriterleri
AC-01 (Kullanıcı Yönetimi Ekranı ve İşlem Seçenekleri): Admin, yönetim panelindeki "Kullanıcı Yönetimi" ekranından sistemde kayıtlı kullanıcıları listeleyebilmeli ve her kullanıcı için "Pasife Al" ile "Hesabı Sil" işlem seçeneklerine erişebilmelidir.

AC-02 (İşlem Onayı Penceresi): Hatalı işlemleri önlemek amacıyla, hesap pasife alma veya silme komutu tetiklendiğinde işlem türünü ve hedef kullanıcıyı belirten bir onay penceresi gösterilmeli ve adminin onayı alınmalıdır.

AC-03 (Hesabı Pasife Alma ve Oturum Sonlandırma): Pasife alınan kullanıcının hesap statüsü "Pasif" (inactive) olarak güncellenmeli, varsa açık oturumu sonlandırılmalı ve geçmiş etkinlik/görev kayıtları korunarak sisteme tekrar giriş yapması engellenmelidir.

AC-04 (Hesap Silme ve Erişim Kapatma): Silme işlemi onaylandığında kullanıcı hesabı sistemden silinmeli (deleted), aktif kullanıcı listelerinden çıkarılmalı ve ilgili kimlik bilgileriyle sisteme erişim tamamen kapatılmalıdır.

AC-05 (Kendi Hesabını ve Son Admini Koruma): Admin kendi aktif hesabını pasife alamamalı veya silememeli; ayrıca sistemde yetkili en az bir aktif admin hesabının kalması zorunlu tutulmalıdır.

3. Test Senaryoları
Senaryo 1: Kullanıcı Hesabının Başarıyla Pasife Alınması
Given (Önkoşul): Admin, "Kullanıcı Yönetimi" ekranındadır ve sistemde active statüsünde bir kullanıcı hesabı bulunmaktadır.

When (Eylem): Admin ilgili kullanıcı için "Pasife Al" butonuna tıklar ve açılan onay penceresinde işlemi onaylar.

Then (Sonuç): Kullanıcının statüsü "Pasif" (inactive) olarak güncellenir, ekranda işlemin başarılı olduğuna dair bildirim gösterilir ve kullanıcının mevcut oturumu kapatılır.

Senaryo 2: Ayrılan Kullanıcının Hesabının Sistemden Silinmesi
Given (Önkoşul): Admin, "Kullanıcı Yönetimi" ekranındadır ve topluluktan ayrılan bir kullanıcının kaydını görüntülemektedir.

When (Eylem): Admin "Hesabı Sil" seçeneğine tıklar ve uyarı penceresinde silme işlemini onaylar.

Then (Sonuç): Kullanıcı hesabı sistemden silinir (deleted), aktif kullanıcı listesinden kaldırılır ve ekranda "Kullanıcı hesabı başarıyla silindi" bildirimi gösterilir.

Senaryo 3: Pasife Alınmış Hesapla Sisteme Giriş Denemesi
Given (Önkoşul): Kullanıcının hesabı admin tarafından pasife alınmış (inactive) durumdadır.

When (Eylem): Kullanıcı doğru e-posta ve şifre bilgileriyle giriş yapmayı dener.

Then (Sonuç): Sistem panele erişimi engeller ve ekranda "Hesabınız pasife alınmıştır, erişim yetkiniz bulunmamaktadır" uyarı mesajını gösterir.