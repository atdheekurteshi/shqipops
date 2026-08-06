export const CURRICULUM = [
  {
    id: "mod-1",
    level: 1,
    youtubeVideoId: "Xrgk023l4lI",
    title: { en: "Introduction to DevOps", sq: "Hyrje në DevOps" },
    description: { 
      en: "Dive into the transformative world of DevOps. Explore the cultural shift that bridges development and operations, learn about the continuous integration and delivery (CI/CD) lifecycle, and understand the core principles that drive modern software engineering.", 
      sq: "Zhytuni në botën transformuese të DevOps. Eksploroni ndryshimin kulturor që lidh zhvillimin dhe operacionet, mësoni rreth ciklit jetësor të integrimit dhe shpërndarjes së vazhdueshme (CI/CD) dhe kuptoni parimet bazë që udhëheqin inxhinierinë moderne të softuerit." 
    },
    duration: "Week 1",
    lessons: {
      en: ["What is DevOps?", "Agile vs DevOps", "The DevOps Lifecycle"],
      sq: ["Çfarë është DevOps?", "Agile vs DevOps", "Cikli Jetësor i DevOps"]
    }
  },
  {
    id: "mod-2",
    level: 1,
    youtubeVideoId: "sWbUDq4S6Y8",
    title: { en: "Linux Fundamentals", sq: "Bazat e Linux" },
    description: { 
      en: "The foundation of any DevOps engineer starts with Linux. Master the command-line interface, navigate complex file systems with ease, manage user permissions, and harness the power of Bash scripting to automate repetitive system tasks.", 
      sq: "Themeli i çdo inxhinieri DevOps fillon me Linux. Përvetësoni ndërfaqen e linjës së komandës, navigoni me lehtësi në sisteme komplekse skedarësh, menaxhoni lejet e përdoruesve dhe shfrytëzoni fuqinë e skriptimit Bash për të automatizuar detyrat e përsëritura të sistemit." 
    },
    duration: "Week 1 to 2",
    lessons: {
      en: ["Introduction to Linux OS", "File System & Navigation", "Permissions & Users", "Bash Scripting Fundamentals"],
      sq: ["Hyrje në Sistemin Operativ Linux", "Sistemi i Skedarëve & Navigimi", "Lejet & Përdoruesit", "Bazat e Skriptimit Bash"]
    }
  },
  {
    id: "mod-3",
    level: 1,
    youtubeVideoId: "RGOj5yH7evk",
    title: { en: "Git & Collaboration", sq: "Git & Bashkëpunimi" },
    description: { 
      en: "Collaboration is key in DevOps. Learn the industry-standard tool for version control: Git. Discover how to track every change in your code, manage multiple branches for feature development, resolve complex merge conflicts, and master the GitHub workflow for team-based projects.", 
      sq: "Bashkëpunimi është kyç në DevOps. Mësoni mjetin standard të industrisë për kontrollin e versioneve: Git. Zbuloni se si të gjurmoni çdo ndryshim në kodin tuaj, të menaxhoni degë të shumta për zhvillimin e veçorive, të zgjidhni konfliktet komplekse të bashkimit dhe të përvetësoni fluksin e punës në GitHub për projekte ekipore." 
    },
    duration: "Week 2 to 3",
    lessons: {
      en: ["Git Basics (init, add, commit)", "Branching & Merging", "Resolving Conflicts", "GitHub Workflows"],
      sq: ["Bazat e Git (init, add, commit)", "Degëzimi & Bashkimi", "Zgjidhja e Konflikteve", "Flukset e Punës në GitHub"]
    }
  },
  {
    id: "mod-4",
    level: 1,
    youtubeVideoId: "37vU0t0TndE",
    title: { en: "Package Management", sq: "Menaxhimi i Paketave" },
    description: { 
      en: "Bridge the gap between code and deployment. Explore essential build tools and package managers like NPM for Node.js and Maven for Java. Understand how to manage external dependencies effectively and ensure your application builds are consistent and reproducible.", 
      sq: "Lidhni hendekun midis kodit dhe vendosjes. Eksploroni mjetet thelbësore të ndërtimit dhe menaxherët e paketave si NPM për Node.js dhe Maven për Java. Kuptoni se si të menaxhoni varësitë e jashtme në mënyrë efektive dhe të siguroheni që ndërtimet e aplikacionit tuaj të jenë të qëndrueshme dhe të riprodhueshme." 
    },
    duration: "Week 3",
    lessons: {
      en: ["NPM & Node.js", "Maven & Gradle", "Package Management Concepts"],
      sq: ["NPM & Node.js", "Maven & Gradle", "Konceptet e Menaxhimit të Paketave"]
    }
  },
  {
    id: "mod-5",
    level: 2,
    youtubeVideoId: "M988_fsOSWo",
    title: { en: "Cloud Infrastructure", sq: "Infrastruktura Cloud" },
    description: { 
      en: "Step into the cloud. Gain a solid understanding of Cloud Computing concepts and Infrastructure as a Service (IaaS). Learn about virtualization technologies, global networking basics, and how the cloud provides scalable, on-demand resources for modern applications.", 
      sq: "Hyni në cloud. Fitoni një kuptim solid të koncepteve të Cloud Computing dhe Infrastrukturës si Shërbim (IaaS). Mësoni rreth teknologjive të virtualizimit, bazave të rrjetëzimit global dhe se si cloud ofron burime të shkallëzueshme sipas kërkesës për aplikacionet moderne." 
    },
    duration: "Week 4",
    lessons: {
      en: ["Cloud Concepts", "Virtualization", "Networking Basics"],
      sq: ["Konceptet e Cloud", "Virtualizimi", "Bazat e Rrjetëzimit"]
    }
  },
  {
    id: "mod-6",
    level: 2,
    youtubeVideoId: "pTFZFxd4hOI",
    title: { en: "Docker Containers", sq: "Kontejnerët Docker" },
    description: { 
      en: "Revolutionize your deployment strategy with containers. Master Docker to package applications and their entire environments into lightweight, portable units. Learn to write efficient Dockerfiles, orchestrate multi-container setups with Docker Compose, and manage persistent data with volumes.", 
      sq: "Revolucionarizoni strategjinë tuaj të vendosjes me kontejnerë. Përvetësoni Docker për të paketuar aplikacionet dhe mjediset e tyre të plota në njësi të lehta dhe portative. Mësoni të shkruani Dockerfiles efikase, të orkestroni konfigurime me shumë kontejnerë me Docker Compose dhe të menaxhoni të dhënat e vazhdueshme me vëllime." 
    },
    duration: "Week 5 to 7",
    lessons: {
      en: ["What are Containers?", "Writing Dockerfiles", "Docker Compose", "Networking & Volumes"],
      sq: ["Çfarë janë Kontejnerët?", "Shkrimi i Dockerfiles", "Docker Compose", "Rrjetëzimi & Vëllimet"]
    }
  },
  {
    id: "mod-7",
    level: 3,
    youtubeVideoId: "scEDHsr3APg",
    title: { en: "Architecting CI/CD", sq: "Arkitekturimi i CI/CD" },
    description: { 
      en: "Automate everything. Build robust CI/CD pipelines using industry leaders like Jenkins and GitHub Actions. Learn to automate testing, security scans, and deployment stages, ensuring that every code change is automatically verified and ready for production.", 
      sq: "Automatizoni gjithçka. Ndërtoni tubacione të fuqishme CI/CD duke përdorur liderët e industrisë si Jenkins dhe GitHub Actions. Mësoni të automatizoni testimin, skanimet e sigurisë dhe fazat e vendosjes, duke u siguruar që çdo ndryshim kodi të verifikohet automatikisht dhe të jetë gati për prodhim." 
    },
    duration: "Week 8 to 10",
    lessons: {
      en: ["Continuous Integration Concepts", "Jenkins & GitHub Actions", "Building a CI/CD Pipeline", "Deploying to Cloud"],
      sq: ["Konceptet e Integrimit të Vazhdueshëm", "Jenkins & GitHub Actions", "Ndërtimi i një Tubacioni CI/CD", "Vendosja në Cloud"]
    }
  },
  {
    id: "mod-8",
    level: 3,
    youtubeVideoId: "RR27Vp4X79E",
    title: { en: "Amazon Web Services", sq: "Amazon Web Services" },
    description: { 
      en: "Master the world's leading cloud provider. Deep dive into Amazon Web Services (AWS) and its core ecosystem. Learn to manage identities with IAM, design secure networks with VPC, deploy scalable compute instances with EC2, and store massive amounts of data with S3.", 
      sq: "Përvetësoni ofruesin kryesor të cloud në botë. Zhytuni thellë në Amazon Web Services (AWS) dhe ekosistemin e tij bazë. Mësoni të menaxhoni identitetet me IAM, të dizajnoni rrjete të sigurta me VPC, të vendosni instanca llogaritëse të shkallëzueshme me EC2 dhe të ruani sasi masive të dhënash me S3." 
    },
    duration: "Week 10 to 11",
    lessons: {
      en: ["Identity and Access Management (IAM)", "Virtual Private Cloud (VPC)", "Compute (EC2) & Storage (S3)"],
      sq: ["Menaxhimi i Identitetit dhe Qasjes (IAM)", "Cloud Privat Virtual (VPC)", "Llogaritja (EC2) & Ruajtja (S3)"]
    }
  },
  {
    id: "mod-9",
    level: 3,
    youtubeVideoId: "Nke5JKiQ9yY",
    title: { en: "Microsoft Azure Cloud Platform", sq: "Platforma Cloud Microsoft Azure" },
    description: { 
      en: "Explore the enterprise-grade cloud. Learn the ins and outs of Microsoft Azure, focusing on resource management with ARM templates, identity integration with Entra ID (formerly Azure AD), and deploying managed Kubernetes clusters using Azure Kubernetes Service (AKS).", 
      sq: "Eksploroni cloud-in e nivelit të ndërmarrjes. Mësoni hollësitë e Microsoft Azure, duke u fokusuar në menaxhimin e burimeve me shabllonet ARM, integrimin e identitetit me Entra ID (ish Azure AD) dhe vendosjen e grupeve të menaxhuara të Kubernetes duke përdorur Shërbimin Azure Kubernetes (AKS)." 
    },
    duration: "Week 11 to 12",
    lessons: {
      en: ["Azure Resource Manager (ARM)", "Azure Active Directory (Entra ID)", "Azure Kubernetes Service (AKS)"],
      sq: ["Menaxheri i Burimeve Azure (ARM)", "Azure Active Directory (Entra ID)", "Shërbimi Azure Kubernetes (AKS)"]
    }
  },
  {
    id: "mod-10",
    level: 3,
    youtubeVideoId: "X48VuDVv0do",
    title: { en: "Kubernetes Orchestration", sq: "Orkestrimi me Kubernetes" },
    description: { 
      en: "Take container management to the next level. Master Kubernetes (K8s) to automate the deployment, scaling, and management of containerized applications. Learn about Pods, Deployments, Services, and how to use Helm charts to package complex Kubernetes applications.", 
      sq: "Ngritni menaxhimin e kontejnerëve në nivelin tjetër. Përvetësoni Kubernetes (K8s) për të automatizuar vendosjen, shkallëzimin dhe menaxhimin e aplikacioneve të kontejnerizuara. Mësoni rreth Pods, Deployments, Services dhe si të përdorni grafikët Helm për të paketuar aplikacione komplekse të Kubernetes." 
    },
    duration: "Week 12 to 16",
    lessons: {
      en: ["K8s Architecture", "Pods, Deployments, & Services", "ConfigMaps & Secrets", "Helm Charts"],
      sq: ["Arkitektura e K8s", "Pods, Deployments, & Services", "ConfigMaps & Secrets", "Helm Charts"]
    }
  },
  {
    id: "mod-11",
    level: 4,
    youtubeVideoId: "l5k1ai_uRIA",
    title: { en: "Infrastructure as Code", sq: "Infrastruktura si Kod" },
    description: { 
      en: "Infrastructure as Code is the future. Learn Terraform to define and provision your entire cloud infrastructure using a declarative configuration language. Master state management, use providers for different clouds, and build reusable modules for consistent infrastructure deployment.", 
      sq: "Infrastruktura si Kod (IaC) është e ardhmja. Mësoni Terraform për të përcaktuar dhe siguruar të gjithë infrastrukturën tuaj cloud duke përdorur një gjuhë konfigurimi deklarative. Përvetësoni menaxhimin e gjendjes, përdorni ofruesit për cloud të ndryshëm dhe ndërtoni module të ripërdorshme për vendosjen e qëndrueshme të infrastrukturës." 
    },
    duration: "Week 17 to 20",
    lessons: {
      en: ["IaC Principles", "Terraform Basics", "Providers & Resources", "State Management"],
      sq: ["Parimet e IaC", "Bazat e Terraform", "Ofruesit & Burimet", "Menaxhimi i Gjendjes"]
    }
  },
  {
    id: "mod-12",
    level: 4,
    youtubeVideoId: "rfscVS0vtbw",
    title: { en: "Automation with Python", sq: "Automatizimi me Python" },
    description: { 
      en: "Empower your DevOps workflows with Python. Learn the fundamentals of Python programming and how to apply them to automate complex DevOps tasks. Discover how to interact with cloud APIs and use libraries like Boto3 to programmatically manage AWS resources.", 
      sq: "Fuqizoni flukset tuaja të punës DevOps me Python. Mësoni bazat e programimit Python dhe si t'i aplikoni ato për të automatizuar detyrat komplekse të DevOps. Zbuloni se si të ndërveproni me API-të e cloud dhe të përdorni biblioteka si Boto3 për të menaxhuar në mënyrë programatike burimet e AWS." 
    },
    duration: "Week 21 to 22",
    lessons: {
      en: ["Programming Basics", "Python Data Structures", "Interacting with APIs", "Boto3 for AWS"],
      sq: ["Bazat e Programimit", "Strukturat e të Dhënave në Python", "Ndërveprimi me API-të", "Boto3 për AWS"]
    }
  },
  {
    id: "mod-13",
    level: 4,
    youtubeVideoId: "gocwRvLhDfI",
    title: { en: "Configuration Management", sq: "Menaxhimi i Konfigurimit" },
    description: { 
      en: "Eliminate manual server configuration. Master Ansible to automate software provisioning, configuration management, and application deployment. Learn to write idempotent Playbooks, organize tasks into Roles, and manage large server inventories with ease.", 
      sq: "Eliminoni konfigurimin manual të serverit. Përvetësoni Ansible për të automatizuar sigurimin e softuerit, menaxhimin e konfigurimit dhe vendosjen e aplikacioneve. Mësoni të shkruani Playbooks idempotente, të organizoni detyrat në Rolet dhe të menaxhoni me lehtësi inventarët e mëdhenj të serverëve." 
    },
    duration: "Week 23 to 25",
    lessons: {
      en: ["Ansible Basics", "Playbooks & Roles", "Inventory Management"],
      sq: ["Bazat e Ansible", "Playbooks & Rolet", "Menaxhimi i Inventarit"]
    }
  },
  {
    id: "mod-14",
    level: 4,
    youtubeVideoId: "h4Sl21AK9fU",
    title: { en: "Monitoring with Prometheus", sq: "Monitorimi me Prometheus" },
    description: { 
      en: "Gain deep visibility into your systems. Set up a professional monitoring stack using Prometheus and Grafana. Learn to collect metrics, write complex queries with PromQL, build stunning visual dashboards, and configure Alertmanager to notify you of critical system issues.", 
      sq: "Fitoni shikueshmëri të thellë në sistemet tuaja. Vendosni një stivë monitorimi profesional duke përdorur Prometheus dhe Grafana. Mësoni të mbledhni metrika, të shkruani kërkesa komplekse me PromQL, të ndërtoni pultet vizuale mahnitëse dhe të konfiguroni Alertmanager për t'ju njoftuar për problemet kritike të sistemit." 
    },
    duration: "Week 25 to 26",
    lessons: {
      en: ["Prometheus Architecture", "PromQL Basics", "Grafana Dashboards", "Alertmanager"],
      sq: ["Arkitektura e Prometheus", "Bazat e PromQL", "Pultet e Grafana", "Menaxheri i Sinjalizimeve"]
    }
  }
];
