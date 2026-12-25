import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-1-lesson-1",
    moduleId: "mod-1",
    title: { en: "What is DevOps?", sq: "Çfarë është DevOps?" },
    content: {
      en: `DevOps is a way of working in which the people who **write** software and the people who **run** it share one goal: getting useful changes to users quickly and safely.

In a traditional company, developers finish the code and hand it to an operations team. Developers are rewarded for change, operations for stability, so each release becomes a conflict. DevOps removes that wall. The same team builds, deploys and looks after its service.

A common summary is **CALMS**:

- **Culture**: shared responsibility, and learning from failures without blame.
- **Automation**: machines do the repetitive work, such as testing and deploying.
- **Lean**: small changes instead of one large, risky release.
- **Measurement**: decisions come from data, not opinions.
- **Sharing**: knowledge and tools are open to the whole team.

Teams often measure themselves with four delivery metrics from the DORA research programme: how often they deploy, how long a change takes to reach production, how many changes cause a failure, and how fast they recover from one.

DevOps is not one tool, and buying Jenkins or Docker does not make a team "DevOps". The tools in this bootcamp support the way of working; they do not replace it.`,
      sq: `DevOps është një mënyrë pune ku njerëzit që **shkruajnë** softuerin dhe ata që e **mbajnë në punë** kanë një qëllim të përbashkët: t'u sjellin përdoruesve ndryshime të dobishme shpejt dhe në mënyrë të sigurt.

Në një kompani tradicionale, zhvilluesit e përfundojnë kodin dhe ia dorëzojnë ekipit të operacioneve. Zhvilluesit vlerësohen për ndryshimet, operacionet për stabilitetin, prandaj çdo version i ri kthehet në konflikt. DevOps e heq këtë mur. I njëjti ekip e ndërton, e vendos dhe kujdeset për shërbimin e vet.

Një përmbledhje e njohur është **CALMS**:

- **Kultura (Culture)**: përgjegjësi e përbashkët dhe mësim nga gabimet pa kërkuar fajtorë.
- **Automatizimi (Automation)**: makinat bëjnë punën e përsëritur, si testimin dhe vendosjen.
- **Thjeshtësia (Lean)**: ndryshime të vogla në vend të një versioni të madh e të rrezikshëm.
- **Matja (Measurement)**: vendimet merren nga të dhënat, jo nga mendimet.
- **Ndarja (Sharing)**: njohuritë dhe mjetet janë të hapura për gjithë ekipin.

Ekipet shpesh e matin veten me katër metrika nga programi kërkimor DORA: sa shpesh vendosin versione të reja, sa kohë i duhet një ndryshimi për të arritur në prodhim, sa ndryshime shkaktojnë defekt dhe sa shpejt rikuperohen prej tij.

DevOps nuk është një mjet i vetëm, dhe blerja e Jenkins ose Docker nuk e bën një ekip "DevOps". Mjetet në këtë bootcamp e mbështesin mënyrën e punës, por nuk e zëvendësojnë atë.`,
    },
    labGoal: {
      en: "Create the public GitHub repository you will use for your lab submissions, and describe DevOps in your own words.",
      sq: "Krijoni repozitorin publik në GitHub që do ta përdorni për dorëzimin e laboratorëve dhe përshkruani DevOps me fjalët tuaja.",
    },
    instructions: {
      en: `1. Create a free account on github.com if you do not have one.
2. Choose **New repository**, name it \`shqipops-journal\`, set it to **Public** and tick **Add a README file**.
3. Open \`README.md\`, press the pencil icon and write 3 to 5 sentences: what DevOps is, and one manual task you know that a team could automate.
4. Press **Commit changes** and save the address of the repository. You will paste it in the lab submission form.`,
      sq: `1. Krijoni një llogari falas në github.com nëse nuk keni.
2. Zgjidhni **New repository**, emërtojeni \`shqipops-journal\`, vendoseni **Public** dhe shënoni **Add a README file**.
3. Hapni \`README.md\`, shtypni ikonën e lapsit dhe shkruani 3 deri në 5 fjali: çfarë është DevOps dhe një detyrë manuale që një ekip mund ta automatizonte.
4. Shtypni **Commit changes** dhe ruani adresën e repozitorit. Do ta vendosni në formularin e dorëzimit të laboratorit.`,
    },
    expectedOutput: `https://github.com/<your-username>/shqipops-journal
README.md`,
    commonErrors: {
      en: [
        "Treating DevOps as a tool or a job title instead of a way of working",
        "Creating the repository as Private, so the instructor cannot open it",
      ],
      sq: [
        "Trajtimi i DevOps si mjet ose titull pune e jo si mënyrë pune",
        "Krijimi i repozitorit si Private, kështu që instruktori nuk mund ta hapë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain DevOps in two sentences",
        "Name the five parts of CALMS",
        "Have a public repository with a README",
      ],
      sq: [
        "Shpjegoni DevOps me dy fjali",
        "Përmendni pesë pjesët e CALMS",
        "Keni një repozitor publik me README",
      ],
    },
    version: "1.1.0",
  },
  {
    id: "mod-1-lesson-2",
    moduleId: "mod-1",
    title: { en: "Agile vs DevOps", sq: "Agile vs DevOps" },
    content: {
      en: `Agile and DevOps are often confused because both prefer small steps and fast feedback. They solve different problems.

**Agile** is about *deciding and building*. Instead of a one-year plan, a team works in short cycles, shows the result and adjusts. Scrum and Kanban are two popular ways to organise it.

**DevOps** is about *delivering and running*. It asks how finished code reaches users safely, and what happens after it gets there.

| Question | Agile | DevOps |
|---|---|---|
| Focus | Planning and building the right thing | Delivering and operating it reliably |
| Feedback from | Customers and stakeholders | Production systems and users |
| Typical practices | Sprints, backlog, reviews | CI/CD, infrastructure as code, monitoring |
| Sign of success | Working software each cycle | Frequent, safe releases |

They work best together. A team that is Agile without DevOps can finish features every two weeks and still release only twice a year. A team with DevOps but no Agile can release every day and still build the wrong thing.

A useful idea shared by both is **work in progress**. The more tasks are open at once, the longer each one takes. A simple board with *To do*, *Doing* and *Done* makes this visible.`,
      sq: `Agile dhe DevOps shpesh ngatërrohen, sepse të dyja parapëlqejnë hapat e vegjël dhe reagimin e shpejtë. Por ato zgjidhin probleme të ndryshme.

**Agile** ka të bëjë me *vendosjen se çfarë të ndërtohet dhe ndërtimin e saj*. Në vend të një plani njëvjeçar, ekipi punon në cikle të shkurtra, e tregon rezultatin dhe përshtatet. Scrum dhe Kanban janë dy mënyra të njohura për ta organizuar punën.

**DevOps** ka të bëjë me *dorëzimin dhe mbajtjen në punë*. Ai pyet si arrin kodi i përfunduar te përdoruesit në mënyrë të sigurt dhe çfarë ndodh pasi të arrijë atje.

| Pyetja | Agile | DevOps |
|---|---|---|
| Fokusi | Planifikimi dhe ndërtimi i gjësë së duhur | Dorëzimi dhe mbajtja në punë me besueshmëri |
| Reagimi vjen nga | Klientët dhe palët e interesuara | Sistemet në prodhim dhe përdoruesit |
| Praktika tipike | Sprinte, backlog, rishikime | CI/CD, infrastruktura si kod, monitorimi |
| Shenja e suksesit | Softuer funksional në çdo cikël | Versione të shpeshta dhe të sigurta |

Ato funksionojnë më mirë së bashku. Një ekip Agile pa DevOps mund të përfundojë veçori çdo dy javë dhe prapë të publikojë vetëm dy herë në vit. Një ekip me DevOps por pa Agile mund të publikojë çdo ditë dhe prapë të ndërtojë gjënë e gabuar.

Një ide e dobishme për të dyja është **puna në proces**. Sa më shumë detyra të hapura njëkohësisht, aq më gjatë zgjat secila. Një tabelë e thjeshtë me *Për t'u bërë*, *Në proces* dhe *E kryer* e bën këtë të dukshme.`,
    },
    labGoal: {
      en: "Plan your own learning as small tasks and track them the way an Agile team does.",
      sq: "Planifikoni mësimin tuaj si detyra të vogla dhe ndiqni ato ashtu siç bën një ekip Agile.",
    },
    instructions: {
      en: `1. In your \`shqipops-journal\` repository open the **Issues** tab.
2. Create three issues, one for each of the next three modules. In each one write what "done" means, for example: "I can create a branch and merge it".
3. Create the labels \`doing\` and \`done\`, then put \`doing\` on **only one** issue.
4. When you finish a module, add \`done\` and close the issue with a one-line comment about what you learned.`,
      sq: `1. Në repozitorin tuaj \`shqipops-journal\` hapni skedën **Issues**.
2. Krijoni tri issues, një për secilin nga tre modulet e ardhshme. Në secilën shkruani çfarë do të thotë "e kryer", për shembull: "Mund të krijoj një degë dhe ta bashkoj".
3. Krijoni etiketat \`doing\` dhe \`done\`, pastaj vendosni \`doing\` **vetëm në një** issue.
4. Kur të përfundoni një modul, shtoni \`done\` dhe mbylleni issue-n me një koment njërreshtor për atë që mësuat.`,
    },
    expectedOutput: `3 Open issues
#1 Linux Fundamentals          doing
#2 Git & Collaboration
#3 Package Management`,
    commonErrors: {
      en: [
        "Thinking a team must choose either Agile or DevOps",
        "Marking every task as \"doing\" at the same time",
      ],
      sq: [
        "Mendimi se ekipi duhet të zgjedhë ose Agile ose DevOps",
        "Shënimi i të gjitha detyrave si \"doing\" në të njëjtën kohë",
      ],
    },
    validationChecklist: {
      en: [
        "Give one difference and one similarity between Agile and DevOps",
        "Explain why too much work in progress slows a team down",
        "Have three issues with a clear definition of done",
      ],
      sq: [
        "Jepni një dallim dhe një ngjashmëri mes Agile dhe DevOps",
        "Shpjegoni pse shumë punë në proces e ngadalëson ekipin",
        "Keni tri issues me përkufizim të qartë të \"e kryer\"",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-1-lesson-3",
    moduleId: "mod-1",
    title: { en: "The DevOps Lifecycle", sq: "Cikli Jetësor i DevOps" },
    content: {
      en: `The DevOps lifecycle is usually drawn as an infinity loop, because the work never really ends: what you learn in production feeds the next plan.

| Stage | Question it answers | Example tools |
|---|---|---|
| Plan | What should we change, and why? | GitHub Issues, Jira |
| Code | How do we write and review it? | Git, GitHub |
| Build | Can we turn it into something runnable? | npm, Maven, Docker |
| Test | Does it still work, and is it safe? | Playwright, JUnit, Trivy |
| Release | Which version is approved? | Git tags, container registry |
| Deploy | How does it reach the servers? | GitHub Actions, Helm |
| Operate | How do we keep it running? | Kubernetes, Terraform, Ansible |
| Monitor | Is it healthy, and do users benefit? | Prometheus, Grafana |

Three terms describe how far the automation goes:

- **Continuous integration (CI)**: every change is merged often and is built and tested automatically.
- **Continuous delivery**: every change that passes is *ready* to go to production, and a person presses the button.
- **Continuous deployment**: every change that passes goes to production *without* a manual step.

Problems cost less the earlier you find them. A bug found by a test costs minutes, while the same bug in production can cost a night's sleep. Moving checks earlier in the loop is called **shifting left**.`,
      sq: `Cikli jetësor i DevOps zakonisht vizatohet si shenja e pafundësisë, sepse puna nuk mbaron kurrë plotësisht: ajo që mësoni në prodhim ushqen planin e ardhshëm.

| Faza | Pyetja së cilës i përgjigjet | Shembuj mjetesh |
|---|---|---|
| Planifikimi (Plan) | Çfarë duhet të ndryshojmë dhe pse? | GitHub Issues, Jira |
| Kodimi (Code) | Si e shkruajmë dhe e rishikojmë? | Git, GitHub |
| Ndërtimi (Build) | A mund ta kthejmë në diçka që ekzekutohet? | npm, Maven, Docker |
| Testimi (Test) | A funksionon ende dhe a është i sigurt? | Playwright, JUnit, Trivy |
| Publikimi (Release) | Cili version është miratuar? | Etiketat Git, regjistri i kontejnerëve |
| Vendosja (Deploy) | Si arrin te serverët? | GitHub Actions, Helm |
| Operimi (Operate) | Si e mbajmë në punë? | Kubernetes, Terraform, Ansible |
| Monitorimi (Monitor) | A është në rregull dhe a përfitojnë përdoruesit? | Prometheus, Grafana |

Tri terma përshkruajnë deri ku shkon automatizimi:

- **Integrimi i vazhdueshëm (CI)**: çdo ndryshim bashkohet shpesh, ndërtohet dhe testohet automatikisht.
- **Dorëzimi i vazhdueshëm (continuous delivery)**: çdo ndryshim që i kalon testet është *gati* për prodhim, dhe një person shtyp butonin.
- **Vendosja e vazhdueshme (continuous deployment)**: çdo ndryshim që i kalon testet shkon në prodhim *pa* hap manual.

Problemet kushtojnë më pak sa më herët t'i gjeni. Një gabim i gjetur nga një test kushton minuta, ndërsa i njëjti gabim në prodhim mund t'ju kushtojë një natë pa gjumë. Zhvendosja e kontrolleve më herët në cikël quhet **shifting left**.`,
    },
    labGoal: {
      en: "Map a real application you use to the eight stages of the lifecycle.",
      sq: "Lidhni një aplikacion real që e përdorni me tetë fazat e ciklit jetësor.",
    },
    instructions: {
      en: `1. In \`shqipops-journal\` choose **Add file**, then **Create new file**, and name it \`lifecycle.md\`.
2. Pick an app you use every day, such as your bank's app. For each of the eight stages write one sentence about what its team probably does there.
3. Under the list, note which stage you think is hardest to automate, and why.
4. Commit the file, then submit the repository address below with a short explanation. This completes the module.`,
      sq: `1. Në \`shqipops-journal\` zgjidhni **Add file**, pastaj **Create new file**, dhe emërtojeni \`lifecycle.md\`.
2. Zgjidhni një aplikacion që e përdorni çdo ditë, për shembull atë të bankës suaj. Për secilën nga tetë fazat shkruani një fjali për atë që ekipi i tij ndoshta bën aty.
3. Nën listë, shënoni cila fazë mendoni se automatizohet më vështirë dhe pse.
4. Ruajeni skedarin me commit, pastaj dorëzoni më poshtë adresën e repozitorit me një shpjegim të shkurtër. Me këtë përfundon moduli.`,
    },
    expectedOutput: `shqipops-journal/
  README.md
  lifecycle.md`,
    commonErrors: {
      en: [
        "Mixing up continuous delivery and continuous deployment",
        "Seeing the lifecycle as a straight line that ends at Deploy",
      ],
      sq: [
        "Ngatërrimi i continuous delivery me continuous deployment",
        "Shikimi i ciklit si vijë e drejtë që mbaron te Vendosja",
      ],
    },
    validationChecklist: {
      en: [
        "List the eight stages in order",
        "Explain the difference between delivery and deployment",
        "Submit your repository with lifecycle.md",
      ],
      sq: [
        "Renditni tetë fazat sipas radhës",
        "Shpjegoni dallimin mes delivery dhe deployment",
        "Dorëzoni repozitorin tuaj me lifecycle.md",
      ],
    },
    version: "1.0.0",
  },
];
