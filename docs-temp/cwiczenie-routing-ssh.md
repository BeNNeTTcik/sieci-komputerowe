---
sidebar_position: 1
title: "Ćwiczenie 1: Routing statyczny i zdalny dostęp do routera przez SSH"
---

<!--- import bibliotek -->
import SprawozdanieHeader from '@site/src/components/SprawozdanieHeader';

# Ćwiczenie 1: Routing statyczny i zdalny dostęp do routera przez SSH

*Część I — Adresacja IP, trasa domyślna oraz konfiguracja routera przez SSH*

## I. Wprowadzenie

<div className="justify">
**Router** to urządzenie warstwy sieciowej modelu OSI, którego zadaniem jest łączenie odrębnych sieci i przekazywanie pakietów między nimi [^tanen]. Każdy interfejs routera należy do innej sieci, a o tym, którym interfejsem wysłać pakiet, router decyduje na podstawie adresu docelowego IP oraz własnej **tablicy routingu** [^rfc1812]. Przełącznik (switch) przekazuje ramki wyłącznie wewnątrz jednej sieci lokalnej — do komunikacji między sieciami zawsze potrzebny jest router.
</div>

### Adresacja IP

<div className="justify">
Każde urządzenie w sieci IPv4 otrzymuje **adres IP** oraz **maskę podsieci**, która określa, jaka część adresu oznacza sieć, a jaka konkretne urządzenie [^rfc791]. Maskę zapisuje się w postaci dziesiętnej (np. 255.255.255.0) albo jako długość prefiksu (np. /24) [^rfc4632]. W każdej sieci dwa adresy są zarezerwowane:
</div>

- **adres sieci** — pierwszy adres w zakresie (np. 192.168.1.0), oznacza całą sieć,
- **adres rozgłoszeniowy** (broadcast) — ostatni adres w zakresie (np. 192.168.1.255), służy do wysłania danych do wszystkich urządzeń w sieci,
- pozostałe adresy mogą zostać przypisane urządzeniom (hostom).

<div className="justify">
Sieć /24 zawiera 256 adresów, z czego 254 można przypisać urządzeniom. Sieć /30 (maska 255.255.255.252) zawiera tylko 4 adresy, a więc **2 adresy dla urządzeń** — dokładnie tyle, ile potrzeba na łączu między dwoma routerami [^kurose].
</div>

<div className="justify">
Komputer, który chce wysłać pakiet do innej sieci, przekazuje go do **bramy domyślnej** — routera w swojej sieci lokalnej [^rfc1122]. Brama domyślna musi należeć do tej samej sieci co komputer. Błędnie ustawiona brama powoduje, że komunikacja wewnątrz sieci lokalnej działa, ale z innymi sieciami — już nie.
</div>

### Routing statyczny i trasa domyślna

<div className="justify">
Tablica routingu zawiera informacje o tym, gdzie wysłać pakiet przeznaczony do danej sieci. Trasy mogą pochodzić z trzech źródeł [^tanen]:
</div>

- **sieci podłączone bezpośrednio** (oznaczenie **C**) — router zna je sam, gdy interfejs ma adres IP i jest włączony,
- **trasy statyczne** (oznaczenie **S**) — wpisywane ręcznie przez administratora,
- **trasy dynamiczne** — wymieniane automatycznie między routerami przez protokoły routingu (np. RIP, OSPF).

<div className="justify">
Szczególnym przypadkiem trasy statycznej jest **trasa domyślna** zapisywana jako 0.0.0.0/0 (adres 0.0.0.0, maska 0.0.0.0). Pasuje ona do każdego adresu docelowego, ale ma najkrótszy możliwy prefiks, więc router używa jej tylko wtedy, gdy nie zna żadnej dokładniejszej trasy [^rfc4632]. Trasa domyślna oznacza więc: *„wszystko, czego nie ma w mojej tablicy, wysyłam do sąsiedniego routera”*. W tablicy routingu jest oznaczona symbolem **S\***.
</div>

### Zdalny dostęp do routera

<div className="justify">
Pierwszą konfigurację routera wykonuje się przez **port konsolowy** i specjalny kabel. W codziennej pracy administrator łączy się z urządzeniem przez sieć — za pomocą protokołu **Telnet** albo **SSH** (Secure Shell). Telnet przesyła wszystkie dane, łącznie z loginem i hasłem, jawnym tekstem [^rfc854]. SSH szyfruje całe połączenie i uwierzytelnia serwer, dlatego jest jedynym zalecanym sposobem zdalnego zarządzania urządzeniami sieciowymi [^rfc4251]. W systemie Windows popularnym klientem SSH jest program **PuTTY**.
</div>

<div className="justify">
Router przygotowany do pracy ma ustawioną **nazwę** (hostname), która pojawia się w znaku zachęty i pozwala odróżnić urządzenia, oraz **baner** — komunikat wyświetlany przy logowaniu, zwykle z ostrzeżeniem, że dostęp mają wyłącznie osoby uprawnione. Po zalogowaniu znak zachęty pokazuje, w jakim trybie pracuje router:
</div>

- `R1>` — **tryb użytkownika** — tylko podgląd podstawowych informacji,
- `R1#` — **tryb uprzywilejowany** — podgląd całej konfiguracji, zapis, diagnostyka,
- `R1(config)#` — **tryb konfiguracji globalnej** — zmiany dotyczące całego urządzenia (np. trasy),
- `R1(config-if)#` — **tryb konfiguracji interfejsu** — zmiany dotyczące jednego interfejsu (np. adres IP).

### Topologia ćwiczenia

<div className="justify">
W ćwiczeniu dwie sieci lokalne — A i B — zostaną połączone przez dwa routery. Routery mają wgraną konfigurację startową: nazwę, baner, interfejs w stronę komputera oraz dostęp przez SSH. Interfejs łączący routery jest wyłączony i nieskonfigurowany. Topologię przedstawiono na Rysunku 1.
</div>

![Rys1](/img/temp/topologia.png)
<div className="text-center">
Rys. 1 Topologia sieci w ćwiczeniu [^claude]
</div>

---

## II. Zadania do wykonania

### Organizacja pracy

<div className="justify">
Klasa pracuje w dwóch grupach. **Grupa A** konfiguruje komputer PC1 i router R1, **grupa B** — komputer PC2 i router R2. Łącze między routerami (sieć 10.0.0.0/30) grupy konfigurują wspólnie — przed rozpoczęciem należy ustalić, która grupa używa adresu `.1`, a która `.2`. Dane logowania do routera: login **`uczen`**, hasło poda prowadzący.
</div>

### Tabela adresacji

Uzupełnij puste pola przed rozpoczęciem konfiguracji.

| Urządzenie | Interfejs | Adres IP | Maska | Brama domyślna |
|---|---|---|---|---|
| R1 | G0/0 | 192.168.1.1 | 255.255.255.0 | — |
| R1 | G0/1 | ……………… | 255.255.255.252 | — |
| R2 | G0/0 | 192.168.2.1 | 255.255.255.0 | — |
| R2 | G0/1 | ……………… | 255.255.255.252 | — |
| PC1 | Ethernet | 192.168.1.10 | ……………… | ……………… |
| PC2 | Ethernet | 192.168.2.10 | ……………… | ……………… |

### Zadanie 1. Konfiguracja adresu IP komputera

<div className="justify">
Bez adresu IP z sieci routera komputer nie nawiąże z nim połączenia, dlatego konfigurację zaczyna się od komputera.
</div>

1. Naciśnij **Win + R**, wpisz `ncpa.cpl` i zatwierdź.
2. Kliknij prawym przyciskiem kartę **Ethernet** → **Właściwości**.
3. Zaznacz **Protokół internetowy w wersji 4 (TCP/IPv4)** → **Właściwości**.
4. Wybierz **Użyj następującego adresu IP** i wpisz adres, maskę oraz bramę z tabeli adresacji.

Tę samą zmianę można wykonać w wierszu poleceń uruchomionym jako administrator:

```
netsh interface ip set address "Ethernet" static 192.168.1.10 255.255.255.0 192.168.1.1
```

Sprawdź konfigurację i połączenie z routerem (grupa B — adres 192.168.2.1):

```
ipconfig
ping 192.168.1.1
```

### Zadanie 2. Połączenie z routerem przez SSH

1. Uruchom program **PuTTY**.
2. W polu **Host Name** wpisz adres swojego routera, **Port**: `22`, **Connection type**: **SSH**, a następnie kliknij **Open**.
3. Przy pierwszym połączeniu PuTTY zapyta o klucz routera — wybierz **Accept**.
4. Zaloguj się: `login as: uczen`, następnie podaj hasło (podczas wpisywania hasło się nie wyświetla).

W sprawozdaniu zapisz treść **banera** wyświetlonego po połączeniu oraz **znak zachęty** routera. W jakim trybie pracuje router?

### Zadanie 3. Sprawdzenie konfiguracji startowej

```
show ip interface brief
show running-config
```

Odpowiedz na pytania:

- Który interfejs ma adres IP i stan **up**?
- Który interfejs jest wyłączony (**administratively down**)?

W wyniku `show running-config` odszukaj polecenia ustawiające nazwę routera, baner i dostęp przez SSH (spacja — następna strona, `q` — wyjście).

### Zadanie 4. Konfiguracja łącza między routerami

Przykład dla routera R1 (grupa B wpisuje swój adres z tabeli adresacji):

```
configure terminal
interface GigabitEthernet0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
end
```

Sprawdź stan interfejsu i połączenie z drugim routerem:

```
show ip interface brief
ping 10.0.0.2
```

<div className="justify">
Interfejs G0/1 przejdzie w stan **up/up** dopiero wtedy, gdy druga grupa włączy swój interfejs. Jeśli ping nie działa, sprawdź, czy oba routery mają adresy z tej samej sieci /30.
</div>

### Zadanie 5. Konfiguracja trasy domyślnej

Na routerze R1 dodaj trasę domyślną wskazującą na router R2 i wyświetl tablicę routingu:

```
configure terminal
ip route 0.0.0.0 0.0.0.0 10.0.0.2
end
show ip route
```

Grupa B wpisuje na R2 trasę wskazującą na adres R1: `ip route 0.0.0.0 0.0.0.0 10.0.0.1`.

<div className="justify">
W tablicy routingu odszukaj wiersze oznaczone literami **C** i **S\***. W sprawozdaniu wyjaśnij, co oznacza każda z nich. Na koniec zapisz konfigurację, aby nie zniknęła po ponownym uruchomieniu routera (na pytanie o nazwę pliku naciśnij **Enter**):
</div>

```
copy running-config startup-config
```

### Zadanie 6. Test komunikacji między sieciami

Z komputera PC1 sprawdź połączenie z komputerem PC2:

```
ping 192.168.2.10
tracert 192.168.2.10
```

<div className="justify">
W sprawozdaniu zapisz adresy, przez które przechodzi pakiet w wyniku polecenia `tracert`, i określ, ile routerów znajduje się na drodze między PC1 a PC2. Jeśli ping do adresu 192.168.2.1 działa, a do PC2 — nie, sieć jest skonfigurowana poprawnie, a ruch blokuje zapora systemu Windows na komputerze PC2 — zgłoś to prowadzącemu.
</div>

:::danger Uwaga
Nie wyłączaj interfejsu **G0/0** i nie zmieniaj jego adresu — to przez niego jesteś połączony z routerem. Utracisz połączenie SSH i odzyskasz je tylko przez kabel konsolowy.
:::

### Pytania kontrolne

1. Dlaczego PuTTY nie łączy się z routerem, zanim ustawisz adres IP na komputerze?
2. Do czego komputerowi potrzebna jest brama domyślna? Co się stanie, jeśli zostanie wpisana błędnie?
3. Ile adresów dla urządzeń zawiera sieć /30? Dlaczego stosuje się ją na łączu między dwoma routerami?
4. Co oznacza zapis `0.0.0.0 0.0.0.0` w poleceniu `ip route`? Kiedy router korzysta z tej trasy?
5. Dlaczego do zarządzania routerem używa się protokołu SSH, a nie Telnet?
6. Co pokazuje polecenie `tracert` i ile skoków dzieli komputery PC1 i PC2?

### Zestawienie poleceń

| Polecenie | Urządzenie | Działanie |
|---|---|---|
| `ipconfig` | PC | wyświetla adres IP, maskę i bramę domyślną |
| `ping adres` | PC, router | sprawdza, czy urządzenie odpowiada |
| `tracert adres` | PC | pokazuje drogę pakietu przez kolejne routery |
| `show ip interface brief` | router | lista interfejsów z adresami i stanem |
| `show ip route` | router | tablica routingu |
| `show running-config` | router | bieżąca konfiguracja |
| `configure terminal` | router | przejście do trybu konfiguracji globalnej |
| `interface nazwa` | router | przejście do konfiguracji interfejsu |
| `ip address adres maska` | router | nadanie adresu IP interfejsowi |
| `no shutdown` | router | włączenie interfejsu |
| `ip route 0.0.0.0 0.0.0.0 adres` | router | dodanie trasy domyślnej |
| `copy running-config startup-config` | router | zapis konfiguracji |
| `end` | router | powrót do trybu uprzywilejowanego |

[^tanen]: A. S. Tanenbaum, D. J. Wetherall, [Sieci komputerowe](https://www.google.com/search?q=%22Sieci+komputerowe%22+Tanenbaum+Wetherall+Helion+wydanie+V), wyd. V, Helion, Gliwice 2012.

[^kurose]: J. F. Kurose, K. W. Ross, [Sieci komputerowe](https://www.google.com/search?q=%22Sieci+komputerowe%22+Kurose+Ross+Helion+wydanie+3), wyd. 3, Helion, Gliwice 2006.

[^rfc791]: J. Postel, [RFC 791](https://www.rfc-editor.org/rfc/rfc791), Internet Protocol, Internet Engineering Task Force, 1981.

[^rfc1122]: R. Braden (red.), [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122), Requirements for Internet Hosts — Communication Layers, Internet Engineering Task Force, 1989.

[^rfc1812]: F. Baker (red.), [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812), Requirements for IP Version 4 Routers, Internet Engineering Task Force, 1995.

[^rfc4632]: V. Fuller, T. Li, [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632), Classless Inter-domain Routing (CIDR): The Internet Address Assignment and Aggregation Plan, Internet Engineering Task Force, 2006.

[^rfc854]: J. Postel, J. Reynolds, [RFC 854](https://www.rfc-editor.org/rfc/rfc854), Telnet Protocol Specification, Internet Engineering Task Force, 1983.

[^rfc4251]: T. Ylonen, C. Lonvick (red.), [RFC 4251](https://www.rfc-editor.org/rfc/rfc4251), The Secure Shell (SSH) Protocol Architecture, Internet Engineering Task Force, 2006.

[^claude]: Grafika wygenerowana przy pomocy – [Claude](https://claude.ai) (Anthropic).
