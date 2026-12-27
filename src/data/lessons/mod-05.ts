import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-5-lesson-1",
    moduleId: "mod-5",
    title: { en: "Cloud Concepts", sq: "Konceptet e Cloud" },
    content: {
      en: `Cloud computing means renting computing resources over the internet and paying for what you use. Instead of buying a server and waiting weeks, you ask an API and get one in a minute. When you no longer need it, you delete it.

There are three service models. The difference is how much you manage yourself:

| Model | You manage | The provider manages | Example |
|---|---|---|---|
| **IaaS** | Operating system, runtime, app, data | Hardware, network, virtualization | AWS EC2, Azure VM |
| **PaaS** | App and data | All of the above plus the OS and runtime | Azure App Service, Render |
| **SaaS** | Your data and settings | Everything else | Gmail, Slack |

Providers divide the world into **regions**, such as Frankfurt. Each region has several **availability zones**: separate data centres that are close to each other. If you run copies in two zones, one can fail and your service continues. Choose a region that is near your users and that meets the rules on where their data may be stored.

**Elasticity** means adding capacity when traffic grows and removing it afterwards. Scaling *up* means a bigger machine. Scaling *out* means more machines.

Security follows the **shared responsibility model**: the provider protects the data centres and hardware, and you protect your accounts, settings and data. Most cloud incidents come from the customer's side, such as a public storage bucket or a leaked key.

Cloud is not automatically cheap. A forgotten server costs money every hour, so set a budget alert on the first day.`,
      sq: `Cloud computing do të thotë të merrni me qira burime kompjuterike përmes internetit dhe të paguani për atë që përdorni. Në vend që të blini një server dhe të prisni javë të tëra, ia kërkoni një API-je dhe e merrni për një minutë. Kur nuk ju duhet më, e fshini.

Ka tri modele shërbimi. Dallimi është sa menaxhoni vetë:

| Modeli | Ju menaxhoni | Ofruesi menaxhon | Shembull |
|---|---|---|---|
| **IaaS** | Sistemin operativ, runtime-in, aplikacionin, të dhënat | Harduerin, rrjetin, virtualizimin | AWS EC2, Azure VM |
| **PaaS** | Aplikacionin dhe të dhënat | Të gjitha më lart plus sistemin operativ dhe runtime-in | Azure App Service, Render |
| **SaaS** | Të dhënat dhe cilësimet tuaja | Gjithçka tjetër | Gmail, Slack |

Ofruesit e ndajnë botën në **rajone**, si Frankfurti. Çdo rajon ka disa **zona disponueshmërie (availability zones)**: qendra të veçanta të dhënash pranë njëra-tjetrës. Nëse mbani kopje në dy zona, njëra mund të bjerë dhe shërbimi juaj vazhdon. Zgjidhni një rajon që është afër përdoruesve dhe që i plotëson rregullat se ku mund të ruhen të dhënat e tyre.

**Elasticiteti** do të thotë të shtoni kapacitet kur rritet trafiku dhe ta hiqni më pas. Shkallëzimi *lart (up)* do të thotë makinë më e madhe. Shkallëzimi *anash (out)* do të thotë më shumë makina.

Siguria ndjek **modelin e përgjegjësisë së përbashkët**: ofruesi mbron qendrat e të dhënave dhe harduerin, ndërsa ju mbroni llogaritë, cilësimet dhe të dhënat tuaja. Shumica e incidenteve në cloud vijnë nga ana e klientit, si një hapësirë ruajtjeje publike ose një çelës i rrjedhur.

Cloud nuk është automatikisht i lirë. Një server i harruar kushton para çdo orë, prandaj vendosni një sinjalizim buxheti që ditën e parë.`,
    },
    labGoal: {
      en: "Choose the right service model for real situations and plan where to run them.",
      sq: "Zgjidhni modelin e duhur të shërbimit për situata reale dhe planifikoni ku do t'i vendosni.",
    },
    instructions: {
      en: `1. In your \`shqipops-journal\` repository create a file \`cloud-decisions.md\`.
2. For each case choose IaaS, PaaS or SaaS and give one reason:
   - A small online shop in Prishtina written in Node.js, with one developer.
   - A bank that must run an old application on a specific Linux version.
   - A school that needs email for 300 students.
3. Choose a region for the shop and explain the choice in one sentence.
4. Write down two things that remain your responsibility in each case.`,
      sq: `1. Në repozitorin tuaj \`shqipops-journal\` krijoni skedarin \`cloud-decisions.md\`.
2. Për çdo rast zgjidhni IaaS, PaaS ose SaaS dhe jepni një arsye:
   - Një dyqan i vogël online në Prishtinë, i shkruar në Node.js, me një zhvillues.
   - Një bankë që duhet të mbajë në punë një aplikacion të vjetër në një version të caktuar të Linux-it.
   - Një shkollë që ka nevojë për email për 300 nxënës.
3. Zgjidhni një rajon për dyqanin dhe shpjegojeni zgjedhjen me një fjali.
4. Shkruani dy gjëra që mbeten përgjegjësia juaj në secilin rast.`,
    },
    expectedOutput: `Shop   -> PaaS  (one developer, no time to patch servers)
Bank   -> IaaS  (needs control of the operating system)
School -> SaaS  (email is a finished product)`,
    commonErrors: {
      en: [
        "Believing that the provider secures your data and accounts for you",
        "Running everything in a single availability zone",
        "Leaving test resources running after the exercise",
      ],
      sq: [
        "Besimi se ofruesi i siguron të dhënat dhe llogaritë në vendin tuaj",
        "Vendosja e gjithçkaje në një zonë të vetme disponueshmërie",
        "Lënia e burimeve të testimit në punë pas ushtrimit",
      ],
    },
    validationChecklist: {
      en: [
        "Compare IaaS, PaaS and SaaS",
        "Explain region and availability zone",
        "Describe the shared responsibility model",
      ],
      sq: [
        "Krahasoni IaaS, PaaS dhe SaaS",
        "Shpjegoni rajonin dhe zonën e disponueshmërisë",
        "Përshkruani modelin e përgjegjësisë së përbashkët",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-5-lesson-2",
    moduleId: "mod-5",
    title: { en: "Virtualization", sq: "Virtualizimi" },
    content: {
      en: `Virtualization lets one physical computer act as many. A program called a **hypervisor** divides the processor, memory and disk between **virtual machines (VMs)**. Each VM has its own operating system and believes it owns the hardware.

- **Type 1** hypervisors run directly on the hardware: KVM, VMware ESXi, Microsoft Hyper-V. Clouds use these.
- **Type 2** hypervisors run as an application on your computer: VirtualBox, VMware Workstation.

VMs made the cloud possible. A provider can create, move and delete them with software, and customers on the same hardware stay separated.

**Containers** are a lighter idea. They share the kernel of the host and package only the application with its libraries:

| | Virtual machine | Container |
|---|---|---|
| Contains | A full operating system | The app and its libraries |
| Typical size | Gigabytes | Megabytes |
| Start time | Tens of seconds | Around a second |
| Isolation | Strong | Weaker, because the kernel is shared |

They are not rivals. In the cloud, containers usually run *inside* VMs.

Some words you will see often:

- **Image**: a template a VM is created from, with the OS already installed.
- **Snapshot**: a saved state of a disk at one moment. Useful before a risky change, but it does not replace a backup stored elsewhere.
- **vCPU**: a share of a physical processor, not always a whole core.`,
      sq: `Virtualizimi i mundëson një kompjuteri fizik të veprojë si shumë. Një program i quajtur **hipervizor (hypervisor)** ua ndan procesorin, memorien dhe diskun **makinave virtuale (VM)**. Çdo VM ka sistemin e vet operativ dhe beson se e zotëron harduerin.

- Hipervizorët e **tipit 1** punojnë drejtpërdrejt mbi harduer: KVM, VMware ESXi, Microsoft Hyper-V. Këta i përdor cloud-i.
- Hipervizorët e **tipit 2** punojnë si aplikacion në kompjuterin tuaj: VirtualBox, VMware Workstation.

VM-të e bënë të mundur cloud-in. Ofruesi mund t'i krijojë, zhvendosë dhe fshijë me softuer, dhe klientët në të njëjtin harduer mbeten të ndarë.

**Kontejnerët** janë një ide më e lehtë. Ata e ndajnë kernelin e makinës pritëse dhe paketojnë vetëm aplikacionin me bibliotekat e tij:

| | Makina virtuale | Kontejneri |
|---|---|---|
| Përmban | Një sistem operativ të plotë | Aplikacionin dhe bibliotekat |
| Madhësia tipike | Gigabajt | Megabajt |
| Koha e nisjes | Dhjetëra sekonda | Rreth një sekondë |
| Izolimi | I fortë | Më i dobët, sepse kerneli ndahet |

Ata nuk janë rivalë. Në cloud, kontejnerët zakonisht punojnë *brenda* VM-ve.

Disa fjalë që do t'i shihni shpesh:

- **Imazh (image)**: shablloni nga i cili krijohet një VM, me sistemin operativ të instaluar.
- **Snapshot**: gjendja e ruajtur e një disku në një çast. I dobishëm para një ndryshimi të rrezikshëm, por nuk e zëvendëson një kopje rezervë të ruajtur diku tjetër.
- **vCPU**: një pjesë e një procesori fizik, jo gjithmonë një bërthamë e plotë.`,
    },
    labGoal: {
      en: "Find out what resources a Linux machine has and whether it is virtual.",
      sq: "Zbuloni çfarë burimesh ka një makinë Linux dhe nëse është virtuale.",
    },
    instructions: {
      en: `1. Run these commands in WSL, on a Linux computer or in the simulator:

\`\`\`bash
nproc                       # number of CPUs this machine sees
free -h                     # memory
df -h /                     # disk space
lscpu | grep -i -E 'model name|hypervisor|virtualization'
systemd-detect-virt         # kvm, wsl, docker, none ...
\`\`\`

2. Decide from the output whether you are on physical hardware, in a VM or in a container.
3. Write down which you would choose, VM or container, for these three: an old Windows application, a Node.js API with ten copies, and a database.`,
      sq: `1. Ekzekutoni këto komanda në WSL, në një kompjuter Linux ose në simulator. Ato tregojnë procesorët, memorien, hapësirën në disk dhe llojin e virtualizimit:

\`\`\`bash
nproc                       # number of CPUs this machine sees
free -h                     # memory
df -h /                     # disk space
lscpu | grep -i -E 'model name|hypervisor|virtualization'
systemd-detect-virt         # kvm, wsl, docker, none ...
\`\`\`

2. Vendosni nga rezultati nëse jeni në harduer fizik, në VM apo në kontejner.
3. Shkruani cilën do ta zgjidhnit, VM apo kontejner, për këto tri: një aplikacion i vjetër Windows, një API Node.js me dhjetë kopje dhe një bazë të dhënash.`,
    },
    expectedOutput: `4
               total        used        free
Mem:           7.7Gi       1.2Gi       5.1Gi
Hypervisor vendor:     Microsoft
Virtualization type:   full
wsl`,
    commonErrors: {
      en: [
        "Saying that a container is a small virtual machine: it has no kernel of its own",
        "Treating a snapshot on the same disk system as a backup",
      ],
      sq: [
        "Thënia se kontejneri është një makinë e vogël virtuale: ai nuk ka kernel të vetin",
        "Trajtimi i një snapshot-i në të njëjtin sistem disqesh si kopje rezervë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain what a hypervisor does",
        "Give three differences between a VM and a container",
        "Check CPU, memory and disk on Linux",
      ],
      sq: [
        "Shpjegoni çfarë bën një hipervizor",
        "Jepni tri dallime mes VM dhe kontejnerit",
        "Kontrolloni CPU, memorien dhe diskun në Linux",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-5-lesson-3",
    moduleId: "mod-5",
    title: { en: "Networking Basics", sq: "Bazat e Rrjetëzimit" },
    content: {
      en: `Most problems in the cloud turn out to be network problems, so these basics repay the effort.

**IP address.** The number that identifies a machine on a network, such as \`10.0.1.25\`. **Private** ranges (\`10.x\`, \`172.16\` to \`172.31\`, \`192.168.x\`) work only inside a network. A **public** address can be reached from the internet.

**CIDR.** A way to write a range of addresses. In \`10.0.1.0/24\` the first 24 bits are fixed, which leaves 256 addresses. A smaller number after the slash means a bigger network: \`/16\` has 65,536.

**Port.** One machine runs many services, and the port says which one you want. Remember 22 for SSH, 80 for HTTP, 443 for HTTPS and 5432 for PostgreSQL.

**DNS.** Translates names into addresses. An **A** record points to an IPv4 address, and a **CNAME** points to another name.

**Firewall.** Decides which traffic may pass. Allow only what is needed. A database should never be open to the whole internet.

**Load balancer.** Receives requests and shares them between several servers, leaving out the ones that are not healthy.

Four commands answer most questions:

\`\`\`bash
ip addr                         # my addresses
dig +short example.com          # name to address (package: dnsutils)
curl -I https://example.com     # ask only for the response headers
ss -tln                         # ports that programs listen on here
\`\`\`

The error message tells you where to look. **Could not resolve host** is a DNS problem. **Connection refused** means the machine answered but nothing listens on that port. **Timed out** usually means that a firewall dropped the traffic.`,
      sq: `Shumica e problemeve në cloud dalin të jenë probleme rrjeti, prandaj këto baza e vlejnë mundin.

**Adresa IP.** Numri që identifikon një makinë në rrjet, si \`10.0.1.25\`. Intervalet **private** (\`10.x\`, \`172.16\` deri \`172.31\`, \`192.168.x\`) funksionojnë vetëm brenda një rrjeti. Një adresë **publike** arrihet nga interneti.

**CIDR.** Mënyrë për të shkruar një interval adresash. Te \`10.0.1.0/24\` 24 bitët e parë janë të fiksuar, dhe mbeten 256 adresa. Një numër më i vogël pas vijës do të thotë rrjet më i madh: \`/16\` ka 65.536.

**Porti.** Një makinë ka shumë shërbime, dhe porti tregon cilin e doni. Mbani mend 22 për SSH, 80 për HTTP, 443 për HTTPS dhe 5432 për PostgreSQL.

**DNS.** I përkthen emrat në adresa. Një regjistrim **A** tregon te një adresë IPv4, dhe një **CNAME** tregon te një emër tjetër.

**Firewall.** Vendos cili trafik mund të kalojë. Lejoni vetëm atë që duhet. Një bazë të dhënash nuk duhet të jetë kurrë e hapur për gjithë internetin.

**Load balancer.** I pranon kërkesat dhe i ndan mes disa serverëve, duke i lënë jashtë ata që nuk janë në rregull.

Katër komanda u përgjigjen shumicës së pyetjeve: adresat e mia, adresa e një emri, përgjigjja e një faqeje dhe portet e hapura këtu.

\`\`\`bash
ip addr                         # my addresses
dig +short example.com          # name to address (package: dnsutils)
curl -I https://example.com     # ask only for the response headers
ss -tln                         # ports that programs listen on here
\`\`\`

Mesazhi i gabimit ju tregon ku të shikoni. **Could not resolve host** është problem DNS. **Connection refused** do të thotë se makina u përgjigj, por asgjë nuk dëgjon në atë port. **Timed out** zakonisht do të thotë se një firewall e ndaloi trafikun.`,
    },
    labGoal: {
      en: "Start a small web server and diagnose it with network tools.",
      sq: "Nisni një server të vogël web dhe diagnostikojeni me mjete rrjeti.",
    },
    instructions: {
      en: `1. Run these commands. The last one is meant to fail:

\`\`\`bash
python3 -m http.server 8000 &
sleep 1
ss -tln | grep 8000
curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8000/
curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8000/nothing
kill %1
curl http://localhost:8000/
\`\`\`

2. Match each result to its meaning: 200 (found), 404 (the server answered but the page does not exist), connection refused (no server).
3. Work out how many addresses are in \`10.0.0.0/16\`, \`10.0.1.0/24\` and \`10.0.1.0/28\`.
4. Add your answers and the command output to \`networking.md\` in your repository, then submit its address. This completes the module.`,
      sq: `1. Ekzekutoni këto komanda. E fundit duhet të dështojë:

\`\`\`bash
python3 -m http.server 8000 &
sleep 1
ss -tln | grep 8000
curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8000/
curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8000/nothing
kill %1
curl http://localhost:8000/
\`\`\`

2. Lidheni çdo rezultat me kuptimin e tij: 200 (u gjet), 404 (serveri u përgjigj, por faqja nuk ekziston), connection refused (nuk ka server).
3. Llogaritni sa adresa ka në \`10.0.0.0/16\`, \`10.0.1.0/24\` dhe \`10.0.1.0/28\`.
4. Shtoni përgjigjet dhe rezultatin e komandave te \`networking.md\` në repozitorin tuaj, pastaj dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `LISTEN 0      5            0.0.0.0:8000       0.0.0.0:*
200
404
curl: (7) Failed to connect to localhost port 8000: Could not connect to server`,
    commonErrors: {
      en: [
        "Opening a port to `0.0.0.0/0` (everyone) just to make something work",
        "Looking for a bug in the app when DNS or a firewall is the cause",
      ],
      sq: [
        "Hapja e një porti për `0.0.0.0/0` (të gjithë) vetëm që diçka të funksionojë",
        "Kërkimi i gabimit në aplikacion kur shkaku është DNS ose firewall-i",
      ],
    },
    validationChecklist: {
      en: [
        "Tell private and public addresses apart",
        "Calculate the size of a CIDR range",
        "Explain the difference between refused and timed out",
      ],
      sq: [
        "Dalloni adresat private nga ato publike",
        "Llogaritni madhësinë e një intervali CIDR",
        "Shpjegoni dallimin mes refused dhe timed out",
      ],
    },
    version: "1.0.0",
  },
];
