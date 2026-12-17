# OTYP-9: Etkinlik Bazlı Bütçe Yönetimi

## 1. Tanım

Bir Topluluk Yöneticisi (`muhasebe` yetkilisi) olarak, istiyorum ki her etkinlik için ayrı bir bütçe tahsisi tanımlayabileyim ve gelir/gider işlemlerini ilgili etkinliklerle ilişkilendirebileyim, böylece etkinlik bazlı harcamaları, kalan bütçeyi ve bütçe aşımlarını global kasa bakiyesini bozmadan kontrol edebileyim.

## 2. Kabul Kriterleri

- **AC-01 (Etkinlik Bütçesi Tanımlama):** Muhasebe yetkilisi, sistemdeki bir etkinlik için para birimi (TL, USD, EUR, GBP), tahsis tutarı ve isteğe bağlı açıklama girerek bütçe tanımlayabilmelidir. Her etkinlik için aynı anda yalnızca bir aktif bütçe kaydı bulunabilmelidir.
- **AC-02 (Bütçe Takibi ve Hesaplama):** Etkinlik bütçesi global kasadan fiili para çıkışı yaratmayan bir harcama üst sınırı olarak izlenmeli; kart üzerinde tahsis edilen tutar, gerçekleşen gider, kalan tutar ve kullanım oranı anlık hesaplanmalıdır. Etkinliğe bağlanmayan işlemler "Genel Bütçe" altında sınıflandırılmalıdır.
- **AC-03 (İşlem İlişkilendirme ve Para Birimi Uyumu):** Gelir veya gider kaydı oluşturulurken isteğe bağlı olarak aktif bütçesi bulunan bir etkinlik seçilebilmeli; işlem yalnızca etkinlik bütçesiyle aynı para biriminde kaydedilebilmelidir. Etkinliğe bağlı gider kaydedildiğinde hem etkinlik harcaması hem de global kasa bakiyesi güncellenmelidir.
- **AC-04 (Bütçe Aşımı Engeli):** Girilen gider tutarı etkinliğin kalan bütçesini veya global kasa bakiyesini aşıyorsa sistem işlemi engellemeli ve kullanıcıya açıklayıcı bir hata mesajı göstermelidir.
- **AC-05 (Bütçe Revizyonu ve Denetim İzi):** Aktif bir etkinlik bütçesi gerekçe belirtilerek güncellenebilmeli; yeni tahsis tutarı mevcut harcamanın altına indirilememelidir. Yapılan revizyonda eski tutar, yeni tutar, gerekçe, kullanıcı ve zaman bilgisi kayıt altına alınmalıdır.
- **AC-06 (Filtreleme ve Silme Koruması):** İşlem geçmişi etkinliğe göre filtrelenebilmeli; tanımlı bütçesi veya harcaması bulunan bir etkinliğin silinmesi engellenerek arşivlemeye yönlendirilmelidir.
- **AC-07 (Yetkilendirme):** Etkinlik bütçesi oluşturma, revize etme ve bütçeye bağlı işlem kaydetme yetkisi yalnızca `muhasebe` rolüne sahip kullanıcılara açık olmalıdır.

## 3. Test Senaryoları

### Senaryo 1: Etkinlik Bütçesinin Başarıyla Tanımlanması
- **Given (Önkoşul):** Kullanıcı `muhasebe` yetkisiyle giriş yapmış ve "Bütçe Yönetimi" panelindedir.
- **When (Eylem):** Bir etkinlik seçer, para birimini "TL", tahsis tutarını "5.000" olarak girer ve bütçeyi kaydeder.
- **Then (Sonuç):** Etkinlik bütçesi kartında tahsis tutarı 5.000 TL, gerçekleşen harcama 0 TL ve kalan bütçe 5.000 TL olarak görüntülenir; global kasa bakiyesi değişmez.

### Senaryo 2: Bütçe Dahilinde Etkinliğe Bağlı Gider Kaydedilmesi
- **Given (Önkoşul):** İlgili etkinliğin 5.000 TL bütçesi ve 1.000 TL mevcut harcaması vardır.
- **When (Eylem):** Yönetici, gider formunda bu etkinliği seçerek 2.000 TL tutarında gider kaydı oluşturur.
- **Then (Sonuç):** Etkinlik harcaması 3.000 TL, kalan bütçe 2.000 TL olarak güncellenir ve global kasa bakiyesinden 2.000 TL düşülür.

### Senaryo 3: Etkinlik Bütçesi Aşımının Engellenmesi (Hata Durumu)
- **Given (Önkoşul):** İlgili etkinliğin kalan bütçesi 1.000 TL'dir.
- **When (Eylem):** Yönetici, bu etkinliğe bağlı 1.500 TL tutarında bir gider kaydetmeyi dener.
- **Then (Sonuç):** Sistem işlemi reddeder, "Etkinlik kalan bütçesi yetersiz" uyarısı verir; etkinlik harcaması ve global bakiye değişmez.

### Senaryo 4: Farklı Para Birimiyle İşlem Bağlama Engeli (Hata Durumu)
- **Given (Önkoşul):** İlgili etkinliğin bütçesi "TL" cinsinden tanımlanmıştır.
- **When (Eylem):** Yönetici, aynı etkinliğe "USD" cinsinden bir gider işlemi bağlamaya çalışır.
- **Then (Sonuç):** Sistem otomatik kur çevrimi yapmaz, para birimi uyuşmazlığı uyarısı vererek işlemi engeller.