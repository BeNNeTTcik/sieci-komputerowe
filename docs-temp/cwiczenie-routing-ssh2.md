---
sidebar_position: 2
title: "Ćwiczenie 2: Routing statyczny i zdalny dostęp do routera przez SSH"
---

<!--- import bibliotek -->

import SprawozdanieHeader from '@site/src/components/SprawozdanieHeader';
import EditableTable from '@site/src/components/EditableTable';
import SharedValue from '@site/src/components/SharedValue';
import CodeBlock from '@site/src/components/CodeBlock';
import Step from '@site/src/components/Step';
import StepByStep from '@site/src/components/StepByStep';

# Ćwiczenie 2: Routing statyczny i zdalny dostęp do routera przez SSH

## I. Wprowadzenie

<div className="justify">
**Router** to urządzenie warstwy sieciowej modelu OSI, którego zadaniem jest łączenie odrębnych sieci i przekazywanie pakietów między nimi [^tanen]. Każdy interfejs routera należy do innej sieci, a o tym, którym interfejsem wysłać pakiet, router decyduje na podstawie adresu docelowego IP oraz własnej **tablicy routingu** [^rfc1812]. Przełącznik (switch) przekazuje ramki wyłącznie wewnątrz jednej sieci lokalnej.
</div>

### Adresacja IP

<div className="justify">
Każde urządzenie w sieci IPv4 otrzymuje **adres IP** oraz **maskę podsieci**, która określa, jaka część adresu oznacza sieć, a jaka konkretne urządzenie [^rfc791]. Maskę zapisuje się w postaci dziesiętnej (np. 255.255.255.0) albo jako długość prefiksu (np. /24) [^rfc4632]. W każdej sieci dwa adresy są zarezerwowane:
</div>

- **adres sieci** - pierwszy adres w zakresie (np. 192.168.1.0), oznacza całą sieć,
- **adres rozgłoszeniowy** (broadcast) - ostatni adres w zakresie (np. 192.168.1.255), służy do wysłania danych do wszystkich urządzeń w sieci,
- pozostałe adresy mogą zostać przypisane urządzeniom (hostom).

<div className="justify">
Sieć /24 zawiera 256 adresów, z czego 254 można przypisać urządzeniom. Sieć /30 (maska 255.255.255.252) zawiera tylko 4 adresy, a więc **2 adresy dla urządzeń**. Dokładnie tyle, ile potrzeba na łączu między dwoma routerami [^kurose].
</div>

<div className="justify">
Komputer, który chce wysłać pakiet do innej sieci, przekazuje go do **bramy domyślnej**. Jest to interfejs routera w swojej sieci lokalnej [^rfc1122]. Brama domyślna musi należeć do tej samej sieci co komputer. Błędnie ustawiona brama powoduje, że komunikacja wewnątrz sieci lokalnej działa, ale z innymi sieciami już nie.
</div>

### Routing statyczny i trasa domyślna

<div className="justify">
Tablica routingu zawiera informacje o tym, gdzie wysłać pakiet przeznaczony do danej sieci. Trasy mogą pochodzić z trzech źródeł [^tanen]:
</div>

- **sieci podłączone bezpośrednio** (oznaczenie **C**) - router zna je sam, gdy interfejs ma adres IP i jest włączony,
- **trasy statyczne** (oznaczenie **S**) - wpisywane ręcznie przez administratora,
- **trasy dynamiczne** - wymieniane automatycznie między routerami przez protokoły routingu (np. RIP, OSPF).

<div className="justify">
Szczególnym przypadkiem trasy statycznej jest **trasa domyślna** zapisywana jako 0.0.0.0/0 (adres 0.0.0.0, maska 0.0.0.0). Pasuje ona do każdego adresu docelowego, ale ma najkrótszy możliwy prefiks, więc router używa jej tylko wtedy, gdy nie zna żadnej dokładniejszej trasy [^rfc4632]. Trasa domyślna oznacza więc: *„wszystko, czego nie ma w mojej tablicy, wysyłam do sąsiedniego routera”*. W tablicy routingu jest oznaczona symbolem **S\***.
</div>

### Topologia ćwiczenia

<div className="justify">
W ćwiczeniu dwie sieci lokalne — A i B — zostaną połączone przez dwa routery. Interfejs łączący routery jest wyłączony i nieskonfigurowany. Topologię przedstawiono na Rysunku 1.
</div>

![Rys1](/img/temp/topologia.png)

<div className="text-center">
Rys. 1 Topologia sieci w ćwiczeniu [^claude]
</div>
---

## II. Zadania do wykonania

### Organizacja pracy

<div className="justify">
Klasa pracuje w dwóch grupach. **Grupa A** konfiguruje komputer PC1 i router R1, **grupa B** — komputer PC2 i router R2. Łącze między routerami (sieć 172.16.1.0/30) grupy konfigurują wspólnie — przed rozpoczęciem należy ustalić, która grupa używa adresu `.1`, a która `.2`.
</div>

Pliki konfiguracyjne do pobrania:

- grupa A — [R1.cfg](/files/R1.cfg),
- grupa B — [R2.cfg](/files/R2.cfg).

### Tabela adresacji

<div className="justify">
Uzupełnij puste pola przed rozpoczęciem konfiguracji. Wpisane wartości zostaną automatycznie wstawione do poleceń w kolejnych zadaniach — każda grupa zobaczy polecenia ze swoimi adresami. Przycisk **Sprawdź** weryfikuje maski i bramy komputerów; adresy łącza 172.16.1.0/30 grupy ustalają między sobą.
</div>

<EditableTable
title="Tab. 1 Adresacja urządzeń"
storageKey="rs-adresacja"
columns={[
{ key: 'urzadzenie', label: 'Urządzenie', readOnly: true },
{ key: 'interfejs', label: 'Interfejs', readOnly: true },
{ key: 'ip', label: 'Adres IP', checkDuplicates: true, placeholder: (row) => row.hint || '' },
{ key: 'maska', label: 'Maska' },
{ key: 'brama', label: 'Brama domyślna' },
]}
initialRows={[
{ urzadzenie: 'R1', interfejs: 'G0/0', ip: '192.168.1.1', maska: '255.255.255.0', brama: '—' },
{ urzadzenie: 'R1', interfejs: 'G0/1', ip: '', maska: '255.255.255.252', brama: '—', hint: '172.16.1.?', shared: { ip: 'rs_r1_g01_ip' } },
{ urzadzenie: 'R2', interfejs: 'G0/0', ip: '192.168.2.1', maska: '255.255.255.0', brama: '—' },
{ urzadzenie: 'R2', interfejs: 'G0/1', ip: '', maska: '255.255.255.252', brama: '—', hint: '172.16.1.?', shared: { ip: 'rs_r2_g01_ip' } },
{ urzadzenie: 'PC1', interfejs: 'Ethernet', ip: '192.168.1.10', maska: '', brama: '', shared: { maska: 'rs_pc1_maska', brama: 'rs_pc1_brama' }, expected: { maska: '255.255.255.0', brama: '192.168.1.1' } },
{ urzadzenie: 'PC2', interfejs: 'Ethernet', ip: '192.168.2.10', maska: '', brama: '', shared: { maska: 'rs_pc2_maska', brama: 'rs_pc2_brama' }, expected: { maska: '255.255.255.0', brama: '192.168.2.1' } },
]}
allowAddRows={false}
allowRemoveRows={false}
/>

### Zadanie 1. Połączenie z routerem przez konsolę

<StepByStep>
<Step title="Podłączenie - I">
Kabel konsolowy (niebieski) podłączyć do gniazda **LPD/Y** w miejsce białego patchcorda (Rysunek 8).

<div className="text-center">
![Rys8](/img/2/podlaczenie1.png)
Rys. 8 Podłączenie kabla konsolowego do gniazda 
</div>
</Step>

<Step title="Podłączenie - II">
Drugą część kabla konsolowego podłącz do portu **USB 3.0** na komputerze tak jak na Rysunku 9.

<div className="text-center">
![Rys9](/img/2/podlaczenie2.png)
Rys. 9 Podłączenie kabla konsolowego do portu USB 3.0
</div>
</Step>

<Step title="Podłączenie - III">
Przy szafie RACK trzeba połączyć gniazdo scienne, gdzie opisy są zgodne z tymi przy komputerach jako **LPD/Y** na patchpanelu. Drugą końcówke podłączamy do Routera w port z **Niebieski Paskiem** (Rysunek 10).

<div className="text-center">
![Rys10](/img/2/podlaczenie3.png)
Rys. 10 Podłączenie gniazda z portem konsolowym switcha
</div>
</Step>

<Step title="Wgranie konfiguracji urządzenia">
1. Sprawdź w **Menedżerze urządzeń** (Windows: Start → wpisz "Menedżer urządzeń" → rozwiń "Porty (COM i LPT)") numer przydzielonego portu, np. `COM7`.
2. Uruchom **PuTTY** wybierz **Connection type**: **Serial**, w polu **Serial line** wp
isz port z **Menedżerze urządzeń** , w polu **Speed** — `9600`. (Rysunek 11):

<div className="text-center">
![Rys11](/img/temp/putty_session.png)

Rys. 11 Konfiguracja połączenia szeregowego [^putty]

</div>
</Step>

<Step title="Wgranie konfiguracji na urządzeniu">
1. Przejdz do zakładki **"Connection"** -> wybierz **"Serial"** -> wprowadz port COM zgodny z tym z **Menedżer urządzeń**, resztę konfiguracji skoryguj wedlug poniższego Rysunku 11. Na koniec  kliknij "Open"
2. Aby zaobserwaować komunikacje kilknij **Enter**.

<div className="text-center">
![Rys11](/img/2/putty.png)

Rys. 11 Konfiguracja połączenia szeregowego 2[^putty]

</div>
</Step>
</StepByStep>

### Zadanie 2. Wgranie konfiguracji startowej

1. W PuTTY przejdź do trybu konfiguracji globalnej:
   ```
   enable
   configure terminal
   ```
2. Zaznacz wszystko i skopiuj (**Ctrl + C**).
3. Kliknij **prawym przyciskiem myszy** w oknie PuTTY — skopiowany tekst zostanie wklejony do routera. Poczekaj, aż router skończy wyświetlać odpowiedzi.

:::warning WAŻNE
Jeśli router zapyta **Do you really want to replace them? [yes/no]:**, wpisz **yes**.
:::

### Zadanie 3. Konfiguracja adresu IP komputera

<div className="justify">
Bez adresu IP z sieci routera komputer nie nawiąże z nim połączenia przez sieć. Odłącz kabel konsolowy i podłącz komputer kablem Ethernet do portu G0/0 routera.
</div>

1. Aby zmienić adres IP należy wejść w **Panel sterowania** -> **Sieć i Internet** -> **Centrum sieci i udostępniania** -> **Zmień ustawienia karty sieciowej** lub naciśnij **Win + R**, wpisz `ncpa.cpl` i zatwierdź.
2. Kliknij prawym przyciskiem kartę **Ethernet2** → **Właściwości**.
3. Zaznacz **Protokół internetowy w wersji 4 (TCP/IPv4)** → **Właściwości**.
4. Wybierz **Użyj następującego adresu IP** i wpisz adres, maskę oraz bramę z Tabeli 1.

Następnie wykonaj test czy wprowadzono zmiany oraz sprawdz czy twoj komputer widzi bramę domyślną. W **Wierszu poleceń** (ikona Windows i wpisz Wiersz poleceń) wykonaj nastepującą komendę.

**Sieć A — PC1:**

<CodeBlock lines={[
'ipconfig',
<>ping <SharedValue shared="rs_pc1_brama" fallback="brama PC1" /></>,
]} />

**Sieć B — PC2:**

<CodeBlock lines={[
'ipconfig',
<>ping <SharedValue shared="rs_pc2_brama" fallback="brama PC2" /></>,
]} />

### Zadanie 4. Połączenie z routerem przez SSH

1. Uruchom **PuTTY**, wybierz **Connection type**: **SSH**.
2. W polu **Host Name** wpisz adres swojego routera (grupa A: `192.168.1.1`, grupa B: `192.168.2.1`), **Port**: `22`, kliknij **Open**.
3. Przy pierwszym połączeniu PuTTY zapyta o klucz routera — wybierz **Accept**.
4. Zaloguj się: `login as: uczen`, następnie podaj hasło `Cisco123`.

### Zadanie 5. Konfiguracja łącza między routerami

Przez połączenie SSH skonfiguruj interfejs G0/1 adresem z Tabeli 1, a następnie sprawdź stan interfejsu i połączenie z drugim routerem.

**Sieć A — R1:**

<CodeBlock lines={[
'R1# configure terminal',
'R1(config)# interface GigabitEthernet0/1',
<>R1(config)# ip address <SharedValue shared="rs_r1_g01_ip" fallback="adres R1 G0/1" /> 255.255.255.252</>,
'R1(config-if)# no shutdown',
'R1(config-if)> end',
'R1# show ip interface brief',
<>R1# ping <SharedValue shared="rs_r2_g01_ip" fallback="adres R2 G0/1" /></>,
]} />

**Sieć B — R2:**

<CodeBlock lines={[
'R1# configure terminal',
'R1(config)# interface GigabitEthernet0/1',
<>R1(config)# ip address <SharedValue shared="rs_r2_g01_ip" fallback="adres R2 G0/1" /> 255.255.255.252</>,
'R1(config-if)# no shutdown',
'R1(config-if)> end',
'R1# show ip interface brief',
<>R1# ping <SharedValue shared="rs_r1_g01_ip" fallback="adres R1 G0/1" /></>,
]} />

<div className="justify">
Interfejs G0/1 przejdzie w stan **up/up** dopiero wtedy, gdy druga grupa włączy swój interfejs. Jeśli ping nie działa, sprawdź, czy oba routery mają adresy z tej samej sieci /30.
</div>

### Zadanie 6. Konfiguracja trasy domyślnej

Dodaj trasę domyślną wskazującą na sąsiedni router i wyświetl tablicę routingu.

**Sieć A — R1:**

<CodeBlock lines={[
'R1# configure terminal',
<>R1(config)# ip route 0.0.0.0 0.0.0.0 <SharedValue shared="rs_r2_g01_ip" fallback="adres R2 G0/1" /></>,
'R1(config)# end',
'R1# show ip route',
]} />

**Sieć B — R2:**

<CodeBlock lines={[
'R1# configure terminal',
<>R1(config) #ip route 0.0.0.0 0.0.0.0 <SharedValue shared="rs_r1_g01_ip" fallback="adres R1 G0/1" /></>,
'R1(config)# end',
'R1# show ip route',
]} />

<div className="justify">
Wiersze oznaczone literą **L** (adres samego interfejsu routera) pomiń.
</div>

### Zadanie 7. Test komunikacji między sieciami

Z komputera PC1 sprawdź połączenie z komputerem PC2 (Wiersz poleceń):

```
ping 192.168.2.10
tracert 192.168.2.10
```

<div className="justify">
Adresy kolejnych skoków z wyniku `tracert` wpisz do Tabeli 5 i kliknij **Sprawdź**.
</div>

<EditableTable
title="Tab. 5 Droga pakietu z PC1 do PC2"
storageKey="rs-tracert"
columns={[
{ key: 'skok', label: 'Skok', readOnly: true },
{ key: 'adres', label: 'Adres IP' },
{ key: 'urzadzenie', label: 'Urządzenie' },
]}
initialRows={[
{ skok: '1', adres: '', urzadzenie: '', expected: { adres: '192.168.1.1', urzadzenie: 'R1' } },
{ skok: '2', adres: '', urzadzenie: '', expectedShared: { adres: 'rs_r2_g01_ip' }, expected: { urzadzenie: 'R2' } },
{ skok: '3', adres: '', urzadzenie: '', expected: { adres: '192.168.2.10', urzadzenie: 'PC2' } },
]}
allowAddRows={false}
allowRemoveRows={false}
/>

:::danger Uwaga
Pracując przez SSH, nie wyłączaj interfejsu **G0/0** i nie zmieniaj jego adresu — to przez niego jesteś połączony z routerem. Utracisz połączenie SSH i odzyskasz dostęp tylko przez kabel konsolowy.
:::

[^tanen]: A. S. Tanenbaum, D. J. Wetherall, [Sieci komputerowe](https://www.google.com/search?q=%22Sieci+komputerowe%22+Tanenbaum+Wetherall+Helion+wydanie+V), wyd. V, Helion, Gliwice 2012.

[^kurose]: J. F. Kurose, K. W. Ross, [Sieci komputerowe](https://www.google.com/search?q=%22Sieci+komputerowe%22+Kurose+Ross+Helion+wydanie+3), wyd. 3, Helion, Gliwice 2006.

[^rfc791]: J. Postel, [RFC 791](https://www.rfc-editor.org/rfc/rfc791), Internet Protocol, Internet Engineering Task Force, 1981.

[^rfc1122]: R. Braden (red.), [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122), Requirements for Internet Hosts — Communication Layers, Internet Engineering Task Force, 1989.

[^rfc1812]: F. Baker (red.), [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812), Requirements for IP Version 4 Routers, Internet Engineering Task Force, 1995.

[^rfc4632]: V. Fuller, T. Li, [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632), Classless Inter-domain Routing (CIDR): The Internet Address Assignment and Aggregation Plan, Internet Engineering Task Force, 2006.

[^rfc854]: J. Postel, J. Reynolds, [RFC 854](https://www.rfc-editor.org/rfc/rfc854), Telnet Protocol Specification, Internet Engineering Task Force, 1983.

[^rfc4251]: T. Ylonen, C. Lonvick (red.), [RFC 4251](https://www.rfc-editor.org/rfc/rfc4251), The Secure Shell (SSH) Protocol Architecture, Internet Engineering Task Force, 2006.

[^claude]: Grafika wygenerowana przy pomocy – [Claude](https://claude.ai) (Anthropic).
