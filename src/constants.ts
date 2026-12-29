export const CURRICULUM = [
  {
    id: "mod-1",
    level: 1,
    youtubeVideoId: "Xrgk023l4lI",
    title: { en: "Introduction to DevOps", sq: "Hyrje në DevOps" },
    description: { 
      en: "What DevOps teams do, how code gets from a laptop to production, and where CI/CD fits in.", 
      sq: "Çfarë bën një ekip DevOps, si kalon kodi nga laptopi në prodhim dhe ku hyn CI/CD." 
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
      en: "Work on the command line: find your way around the file system, set permissions and automate small jobs with Bash.", 
      sq: "Punoni në rreshtin e komandave: lëvizni nëpër skedarë, vendosni lejet dhe automatizoni punë të vogla me Bash." 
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
      en: "Record changes with Git, work in branches, resolve merge conflicts and open pull requests on GitHub.", 
      sq: "Ruani ndryshimet me Git, punoni me degë, zgjidhni konfliktet dhe hapni pull request në GitHub." 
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
      en: "Install dependencies and build projects with npm, Maven and Gradle, and get the same result every time.", 
      sq: "Instaloni varësitë dhe ndërtoni projekte me npm, Maven dhe Gradle, me të njëjtin rezultat çdo herë." 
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
      en: "Servers you rent instead of buy: virtual machines, networks and what the cloud provider takes care of.", 
      sq: "Serverë me qira në vend të blerjes: makina virtuale, rrjete dhe çfarë mbulon ofruesi i cloud-it." 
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
      en: "Write Dockerfiles, run several containers together with Docker Compose and keep their data in volumes.", 
      sq: "Shkruani Dockerfile, ekzekutoni disa kontejnerë bashkë me Docker Compose dhe ruajini të dhënat në volume." 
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
    title: { en: "CI/CD pipelines", sq: "Pipeline CI/CD" },
    description: { 
      en: "Build a pipeline in Jenkins and GitHub Actions that tests every change and then deploys it.", 
      sq: "Ndërtoni në Jenkins dhe GitHub Actions një pipeline që teston çdo ndryshim dhe pastaj e publikon." 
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
      en: "Set up users and permissions with IAM, a network with VPC, a server on EC2 and file storage on S3.", 
      sq: "Krijoni përdorues dhe leje me IAM, një rrjet me VPC, një server në EC2 dhe hapësirë për skedarë në S3." 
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
    title: { en: "Microsoft Azure", sq: "Microsoft Azure" },
    description: { 
      en: "Describe resources with ARM templates, manage sign-in with Entra ID and run a cluster on AKS.", 
      sq: "Përshkruani burimet me shabllone ARM, menaxhoni hyrjen me Entra ID dhe ekzekutoni një cluster në AKS." 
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
    title: { en: "Kubernetes", sq: "Kubernetes" },
    description: { 
      en: "Run containers on a cluster with Pods, Deployments and Services, then package the setup with Helm.", 
      sq: "Ekzekutoni kontejnerë në një cluster me Pods, Deployments dhe Services, pastaj paketojeni konfigurimin me Helm." 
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
      en: "Describe servers and networks in Terraform files, keep track of state and reuse your work as modules.", 
      sq: "Përshkruani serverët dhe rrjetet në skedarë Terraform, ruani gjendjen dhe ripërdoreni punën si module." 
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
      en: "Learn enough Python to call APIs and manage AWS resources from a script with Boto3.", 
      sq: "Mësoni aq Python sa të thërrisni API dhe të menaxhoni burime në AWS nga një skript me Boto3." 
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
      en: "Configure many servers at once with Ansible playbooks, roles and inventories.", 
      sq: "Konfiguroni shumë serverë njëherësh me playbook, role dhe inventarë të Ansible." 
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
      en: "Collect metrics with Prometheus, chart them in Grafana and get an alert when something breaks.", 
      sq: "Mblidhni metrika me Prometheus, shfaqini në Grafana dhe merrni njoftim kur diçka prishet." 
    },
    duration: "Week 25 to 26",
    lessons: {
      en: ["Prometheus Architecture", "PromQL Basics", "Grafana Dashboards", "Alertmanager"],
      sq: ["Arkitektura e Prometheus", "Bazat e PromQL", "Pultet e Grafana", "Menaxheri i Sinjalizimeve"]
    }
  }
];
