# Atatürk Topluluğu Öğrenci Topluluk Yönetim Platformu

## 1. Genel Bilgi

Bu proje, bir öğrenci topluluğunun üyelik başvurularını, etkinliklerini, duyurularını ve bütçe hareketlerini tek bir web arayüzü üzerinden yönetebilmesi amacıyla geliştirilmiş bir platformdur. Platform, birbirinden bağımsız iki kullanıcı grubuna hizmet eder:

- **Üyeler:** Topluluğa başvuru yapan, onaylandıktan sonra etkinlik ve duyuruları takip eden öğrenciler.
- **Yetkililer:** Üyelik başvurularını değerlendiren, etkinlik ve duyuru yayımlayan, bütçe kayıtlarını tutan topluluk yöneticileri.

Arayüz, kullanıcıyı yönlendirmek amacıyla tasarlanmış sade bir yapı sunar. Her sayfa, kullanıcının bulunduğu aşamaya uygun işlemleri öne çıkarır; geçersiz veya eksik bilgi girildiğinde ilgili alanın altında açıklayıcı bir uyarı gösterilir.

## 2. Sisteme Erişim

Platforma erişim, proje klasöründeki `index.html` dosyasının bir web tarayıcısında açılmasıyla başlar. Uygulama, Firebase kimlik doğrulama ve veri tabanı servislerini kullandığından internet bağlantısı gerektirir.

### 2.1 Giriş Ekranı

Giriş ekranı açıldığında kullanıcıyı koyu tema ağırlıklı, cam efektli bir arayüz karşılar. Ekranın sol bölümünde topluluğun adı, kısa bir tanıtım metni ve platformun sunduğu hizmetleri özetleyen bir özellik listesi yer alır. Sağ bölümde ise giriş formu bulunur.

Ekranın sağ üst köşesindeki tema düğmesi ile koyu ve açık tema arasında geçiş yapılabilir. Yapılan seçim tarayıcıda saklanır ve sonraki ziyaretlerde korunur.

### 2.2 Üye Girişi

Giriş formunda iki alan bulunur:

- **E-posta Adresi:** Kayıt sırasında kullanılan geçerli e-posta adresi.
- **Şifre:** Hesaba ait şifre.

Şifre alanının sağındaki göz simgesi, girilen şifrenin görünür veya gizli olmasını sağlar. Form gönderildiğinde bilgiler doğrulanır; eksik veya hatalı alan varsa ilgili alanın altında uyarı gösterilir.

Giriş denemesi başarılı olduğunda sistem, kullanıcının hesap durumunu denetler. Yalnızca **onaylı** üyeler üye paneline yönlendirilir. Diğer durumlarda giriş tamamlanmaz ve kullanıcıya aşağıdaki açıklamalardan biri gösterilir:

- Başvurunun yönetim onayı beklediği,
- Başvurunun onaylanmadığı,
- Hesabın askıya alındığı,
- Hesaba ait bir üyelik kaydının bulunmadığı.

Giriş ekranının alt kısmında **Kayıt Ol** ve **Yetkili Girişi** bağlantıları yer alır.

### 2.3 Kayıt Olma

Kayıt ekranı, giriş ekranındaki **Kayıt Ol** bağlantısı üzerinden açılır. Kullanıcıdan aşağıdaki bilgiler istenir:

| Alan | Açıklama |
| --- | --- |
| Ad | Yalnızca harflerden oluşan, 2 ile 40 karakter arasındaki ad. |
| Soyad | Yalnızca harflerden oluşan, 2 ile 40 karakter arasındaki soyad. |
| Öğrenci No | 6 ile 12 haneli, yalnızca rakamlardan oluşan ve daha önce kullanılmamış numara. |
| Bölüm | 2 ile 80 karakter arasındaki bölüm adı. |
| Kullanıcı Adı | 3 ile 20 karakter arasında; küçük harf, rakam ve alt çizgi içerebilir. |
| E-posta Adresi | Geçerli biçimde bir e-posta adresi. |
| Şifre | En az 8 karakter; en az bir harf ve en az bir rakam içermelidir. |
| Şifre Tekrar | Şifre ile birebir aynı olmalıdır. |

Kullanıcı adı, öğrenci numarası ve e-posta adresi sistem genelinde benzersiz olmalıdır. Şifre tekrar alanı doldurulurken iki şifrenin eşleşip eşleşmediği anlık olarak bildirilir.

Kayıt işlemi tamamlandığında kullanıcı doğrudan giriş yapmaz. Başvuru **Beklemede** durumuna alınır ve yönetim onayı beklenir. Onay gerçekleştikten sonra kullanıcı, kayıt sırasında belirlediği e-posta ve şifre ile giriş yapabilir.

### 2.4 Yetkili Girişi

Yetkili girişi, giriş ekranındaki **Yetkili Girişi** bağlantısı üzerinden erişilen ayrı bir sayfada gerçekleştirilir. Bu sayfa, üye girişinden farklı olarak yalnızca yönetim yetkisi tanımlanmış hesaplara açıktır.

Yetkili girişi sırasında e-posta adresi ve şifre doğrulanır; ardından hesaba tanımlı yetki modülü denetlenir. Yetkisi bulunmayan veya tanımlanmamış hesaplar yönetim paneline alınmaz. Başarılı giriş sonrasında kullanıcı yetkili paneline yönlendirilir.

## 3. Üye Paneli

Onaylı üyeler giriş yaptığında üye paneline yönlendirilir. Panel, sol taraftaki menü ve sağdaki içerik alanından oluşur. Sayfanın üst kısmında oturum açan üyenin adı, rolü, tema düğmesi ve **Çıkış Yap** düğmesi bulunur.

### 3.1 Genel Bakış

Genel Bakış bölümü, üyeye ait özet bilgileri bir arada sunar:

- Karşılama başlığı ve kısa yönlendirme metni,
- Atatürk'e ait bir sözün yazı animasyonu ile gösterimi,
- Üyenin adı, kullanıcı adı, e-posta adresi ve rolü,
- Topluluğa kayıt tarihi ve hesaplanan üyelik süresi,
- Hesap ayarlarına hızlı erişim düğmeleri,
- En güncel duyuruların özeti,
- Etkinliklere verilen katılım yanıtlarının özeti.

Duyuru ve katılım özetlerindeki **Tümünü Gör** düğmeleri ilgili bölüme geçiş sağlar.

### 3.2 Etkinlikler

Etkinlikler bölümünde topluluk tarafından yayımlanan etkinlikler kart biçiminde listelenir. Her kartta etkinlik görseli, adı, tarihi ve açıklaması yer alır.

Üye, bir etkinlik kartına tıklayarak detay penceresini açabilir. Bu pencerede etkinliğin ayrıntıları ve iki katılım seçeneği sunulur:

- **Katılıyorum**
- **Katılmıyorum**

Verilen yanıt kaydedilir ve etkinlikteki toplam katılım sayıları güncellenir. Süresi dolmuş veya yönetim tarafından kapatılmış etkinliklerde katılım yanıtı verilemez; arayüz bu durumu kullanıcıya bildirir.

### 3.3 Duyurular

Duyurular bölümünde topluluk yönetimi tarafından yayımlanan tüm duyurular, en yeniden eskiye doğru listelenir. Her duyuruda başlık, tarih, içerik ve duyuruyu oluşturan kişinin adı bulunur.

### 3.4 Hesap Ayarları

Hesap Ayarları bölümü, üyenin kendi bilgilerini güncelleyebildiği dört ayrı karttan oluşur:

- **Ad ve Soyad Değiştirme:** Profilde ve katılım listelerinde görünen ad bilgisini günceller.
- **Kullanıcı Adı Değiştirme:** Sistem genelinde benzersiz olacak yeni bir kullanıcı adı belirler.
- **E-posta Adresi Değiştirme:** Güvenlik amacıyla mevcut şifrenin doğrulanmasını ister.
- **Şifre Değiştirme:** Mevcut şifreyi doğrulayarak yeni bir şifre belirler.

Her işlem sonunda sonuç, ekranın uygun bölümünde bildirim olarak gösterilir. Geçersiz veya eksik bilgi girilmesi durumunda işlem gerçekleştirilmez ve ilgili alan işaretlenir.

## 4. Yetkili Paneli

Yetkili paneli, hesaba tanımlı yetkiye göre yalnızca ilgili yönetim modüllerini görüntüler. Panelin sol menüsünde kullanıcının yetkisi dahilindeki bölümler listelenir; yetkisi bulunmayan bölümler gösterilmez.

### 4.1 Genel Bakış

Yetkili, giriş yaptığında önce hesap özetiyle karşılaşır. Bu bölümde yetkilinin adı, e-posta adresi ve rolü görüntülenir. Yetkili, ad ve soyad bilgisini tanımlayabilir veya güncelleyebilir; mevcut şifresini doğrulayarak yeni şifre belirleyebilir.

### 4.2 Üyelik Yönetimi

Üyelik Yönetimi modülü, yalnızca bu yetkiye sahip yetkililere açıktır. Modülde aşağıdaki işlemler yapılabilir:

- Toplam üye, onay bekleyen başvuru, onaylı üye ve askıya alınan hesap sayılarının görüntülenmesi,
- Üyelerin ad, soyad, kullanıcı adı veya e-posta adresine göre aranması,
- Başvuruların duruma göre filtrelenmesi,
- Bekleyen başvuruların onaylanması veya reddedilmesi,
- Onaylı üyelerin askıya alınması ve askıya alınan hesapların yeniden etkinleştirilmesi,
- Üyelere şifre sıfırlama bağlantısı gönderilmesi.

Üye listesinde her satırda üyenin kimlik bilgileri, e-posta adresi, kayıt tarihi ve hesap durumu yer alır. İşlem düğmeleri, üyenin mevcut durumuna göre değişir.

### 4.3 Etkinlik ve Duyuru Yönetimi

Etkinlik ve duyuru yönetimi, **Etkinlik Yönetimi** yetkisine sahip yetkililere açıktır.

**Etkinlik Yönetimi** bölümünde yeni etkinlik oluşturulabilir. Etkinlik oluşturulurken şu bilgiler girilir:

- Etkinlik fotoğrafı (JPG, PNG, WebP veya GIF; en fazla 5 MB),
- Etkinlik adı,
- Etkinliği oluşturan kişinin adı ve soyadı,
- Bugünden ileri bir etkinlik tarihi,
- Etkinlik açıklaması.

Yayımlanan etkinlikler kart biçiminde listelenir. Yetkili, kart üzerindeki işlemlerle etkinliği düzenleyebilir, silebilir, katılım durumunu görüntüleyebilir ve etkinliği kapatabilir veya yeniden açabilir. Katılım durumu penceresinde etkinliğe **Katılıyorum** ve **Katılmıyorum** yanıtı veren üyeler ayrı sekmelerde gösterilir.

**Duyurular** bölümünde yeni duyuru oluşturulabilir. Duyuru için başlık, duyuruyu oluşturan kişinin adı ve soyadı, duyuru tarihi ve açıklama bilgileri girilir. Yayımlanan duyurular listelenir; yetkili, duyuruları düzenleyebilir veya silebilir.

### 4.4 Bütçe Yönetimi

Bütçe Yönetimi modülü, **Muhasebe** yetkisine sahip yetkililere açıktır. Modülde topluluk kasasındaki gelir ve gider hareketleri takip edilir.

- **Bakiye Girişi Yap:** Tek seferde 1 ile 5 arasında gelir kaynağı eklenebilir.
- **Bakiye Çıkışı:** Tek seferde 1 ile 5 arasında gider kalemi girilebilir. Mevcut bakiyeyi aşan çıkış işlemlerine izin verilmez.
- **Hareketleri Görüntüle:** Geçmiş gelir ve gider kayıtları incelenebilir.

Bölümün üst kısmında güncel bakiye, toplam gelir ve toplam gider bilgileri yer alır. Alt kısımda ise en son kaydedilen bütçe hareketleri listelenir. Her işlem sonrasında bakiye anlık olarak güncellenir.

## 5. Hesap Durumları ve Erişim Kuralları

Platformda üye hesapları dört farklı durumda bulunabilir:

| Durum | Anlamı | Panele Erişim |
| --- | --- | --- |
| Beklemede | Başvuru alınmış, yönetim değerlendirmesi sürmektedir. | Yok |
| Onaylı | Başvuru yönetim tarafından onaylanmıştır. | Var |
| Reddedildi | Başvuru yönetim tarafından onaylanmamıştır. | Yok |
| Askıya Alındı | Hesap, yönetim tarafından geçici olarak kapatılmıştır. | Yok |

Giriş sırasında yalnızca **Onaylı** durumundaki hesaplar üye paneline yönlendirilir. Diğer durumlardaki kullanıcılara, hesaplarının mevcut durumunu açıklayan bir mesaj gösterilir ve oturum açılmaz.

Yetkili hesapları bu üyelik akışından bağımsızdır. Yetkili girişi, ayrı bir yetki denetimi üzerinden gerçekleştirilir ve yalnızca geçerli bir yetki modülü tanımlanmış hesaplara panel erişimi sağlanır.

## 6. Arayüz Özellikleri

Platformun kullanıcı arayüzü aşağıdaki ortak özellikleri sunar:

- Koyu ve açık tema desteği; seçimin tarayıcıda saklanması.
- Masaüstü ve mobil ekranlara uyum sağlayan duyarlı yerleşim.
- Giriş, kayıt ve ayar formlarında alan bazlı doğrulama ve açıklayıcı hata mesajları.
- Şifre alanlarında görünürlük denetimi.
- İşlemler sırasında düğmelerde yüklenme göstergesi ve sonuç bildirimleri.
- Klavye ile kullanılabilen, erişilebilirlik nitelikleri tanımlanmış pencereler ve formlar.
- Giriş ekranında hareketli arka plan ve yazı animasyonu.

## 7. Çalıştırma ve Teknik Notlar

- Uygulamanın başlangıç sayfası `index.html` dosyasıdır. Diğer sayfalar bu sayfa üzerinden yönlendirme ile açılır.
- Sayfalar arasındaki geçişler ve kimlik doğrulama işlemleri için Firebase Authentication, Firestore ve Realtime Database servisleri kullanılır. Bu nedenle uygulamanın çalışması için internet bağlantısı ve geçerli bir Firebase yapılandırması gereklidir.
- Yapılandırma bilgileri `js/firebase-config.js` dosyasında tanımlıdır. Projenin farklı bir Firebase projesiyle kullanılması durumunda bu dosyanın güncellenmesi gerekir.
- Üye paneli `dashboard.html`, yetkili giriş sayfası `admin-login.html`, yetkili paneli `admin-dashboard.html` dosyaları üzerinden çalışır.
- Üye ve yetkili panelleri arama motorlarında dizine eklenmemesi amacıyla `noindex` ve `nofollow` meta etiketleriyle yapılandırılmıştır.

## 8. Dosya Yapısı

| Yol | İçerik |
| --- | --- |
| `index.html` | Üye giriş ve kayıt ekranı. |
| `dashboard.html` | Onaylı üyelerin paneli. |
| `admin-login.html` | Yetkili giriş ekranı. |
| `admin-dashboard.html` | Yetkili yönetim paneli. |
| `css/` | Sayfa ve bileşen stilleri. |
| `js/` | Kimlik doğrulama, veri işlemleri ve arayüz davranışları. |
| `assets/` | Simge ve görsel dosyaları. |

## 9. Sık Karşılaşılan Durumlar

- **Giriş yapılamıyor:** Hesabın **Onaylı** durumda olduğundan ve e-posta ile şifrenin doğru girildiğinden emin olunmalıdır. Başvuru henüz onaylanmadıysa giriş yapılamaz.
- **Kayıt tamamlanamıyor:** Kullanıcı adı, öğrenci numarası veya e-posta adresi daha önce kullanılmış olabilir. Ayrıca şifrenin en az 8 karakter, en az bir harf ve en az bir rakam içermesi gerekir.
- **Bağlantı hatası:** İnternet bağlantısı ve Firebase yapılandırmasının geçerli olduğu kontrol edilmelidir.
- **Yetkili paneline erişilemiyor:** Hesaba geçerli bir yetki modülü tanımlanmamış olabilir. Yetkili hesabının yönetim tarafından yapılandırılması gerekir.
