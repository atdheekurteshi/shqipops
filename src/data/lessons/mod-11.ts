import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-11-lesson-1",
    moduleId: "mod-11",
    title: { en: "IaC Principles", sq: "Parimet e IaC" },
    content: {
      en: `**Infrastructure as Code (IaC)** means that servers, networks and databases are described in files that live in Git, and a tool creates them. Nobody clicks in a console.

Why it matters:

- **Repeatable**: test and production are built from the same code.
- **Reviewable**: a colleague sees the change in a pull request *before* it happens.
- **Traceable**: \`git log\` says who changed the firewall, when and why.
- **Recoverable**: if a region is lost, you build the environment again.

There are two styles. **Imperative** code lists steps:

\`\`\`bash
# imperative: a list of steps
mkdir /srv/app
useradd app
\`\`\`

Run it a second time and it fails, because the folder already exists. **Declarative** code describes the result:

\`\`\`hcl
# declarative: the result you want
resource "aws_s3_bucket" "backups" {
  bucket = "shqipops-backups"
}
\`\`\`

The tool compares this with reality and does only what is missing. Running it again changes nothing. This property is called **idempotence**, and it makes automation safe to repeat.

When someone changes the infrastructure by hand, code and reality no longer match. This is **drift**. The cure is a team rule: every change goes through the code.

The tools have different jobs:

| Tool | Main job |
|---|---|
| Terraform, OpenTofu, Pulumi | Create infrastructure in any cloud |
| CloudFormation, Bicep | Create infrastructure in AWS or Azure |
| Ansible | Configure what runs inside servers |

**Immutable infrastructure** goes further: you do not repair a server, you replace it with a new one built from an updated image. Containers work the same way.`,
      sq: `**Infrastruktura si Kod (IaC)** do të thotë që serverët, rrjetet dhe bazat e të dhënave përshkruhen në skedarë që jetojnë në Git, dhe një mjet i krijon ato. Askush nuk klikon në konzolë.

Pse ka rëndësi:

- **E përsëritshme**: testi dhe prodhimi ndërtohen nga i njëjti kod.
- **E rishikueshme**: një koleg e sheh ndryshimin në një pull request *para* se të ndodhë.
- **E gjurmueshme**: \`git log\` tregon kush e ndryshoi firewall-in, kur dhe pse.
- **E rikuperueshme**: nëse humbet një rajon, e ndërtoni mjedisin përsëri.

Ka dy stile. Kodi **imperativ** i rendit hapat:

\`\`\`bash
# imperative: a list of steps
mkdir /srv/app
useradd app
\`\`\`

Ekzekutojeni herën e dytë dhe dështon, sepse dosja ekziston tashmë. Kodi **deklarativ** e përshkruan rezultatin:

\`\`\`hcl
# declarative: the result you want
resource "aws_s3_bucket" "backups" {
  bucket = "shqipops-backups"
}
\`\`\`

Mjeti e krahason këtë me realitetin dhe bën vetëm atë që mungon. Ekzekutimi i sërishëm nuk ndryshon asgjë. Kjo veti quhet **idempotencë** dhe e bën automatizimin të sigurt për t'u përsëritur.

Kur dikush e ndryshon infrastrukturën me dorë, kodi dhe realiteti nuk përputhen më. Kjo quhet **drift (devijim)**. Ilaçi është një rregull ekipi: çdo ndryshim kalon përmes kodit.

Mjetet kanë punë të ndryshme:

| Mjeti | Puna kryesore |
|---|---|
| Terraform, OpenTofu, Pulumi | Krijojnë infrastrukturë në çdo cloud |
| CloudFormation, Bicep | Krijojnë infrastrukturë në AWS ose Azure |
| Ansible | Konfiguron atë që punon brenda serverëve |

**Infrastruktura e pandryshueshme (immutable)** shkon më tej: serverin nuk e riparoni, por e zëvendësoni me një të ri të ndërtuar nga një imazh i përditësuar. Kontejnerët punojnë njësoj.`,
    },
    labGoal: {
      en: "See for yourself the difference between a script that breaks on the second run and one that does not.",
      sq: "Shihni vetë dallimin mes një skripti që prishet në ekzekutimin e dytë dhe një tjetri që nuk prishet.",
    },
    instructions: {
      en: `1. Run \`mkdir /tmp/iac-demo\` twice. What happens the second time?
2. Run \`mkdir -p /tmp/iac-demo\` twice. This one is idempotent.
3. Run \`echo "port=80" >> /tmp/iac-demo/app.conf\` three times and look at the file with \`cat\`. Is it idempotent?
4. Write a version that always leaves exactly one line, for example with \`echo "port=80" > /tmp/iac-demo/app.conf\`.
5. In your repository write three sentences on how IaC would prevent this situation: a server was created by hand two years ago, has a wrong firewall rule, and nobody knows who changed it.`,
      sq: `1. Ekzekutoni \`mkdir /tmp/iac-demo\` dy herë. Çfarë ndodh herën e dytë?
2. Ekzekutoni \`mkdir -p /tmp/iac-demo\` dy herë. Kjo është idempotente.
3. Ekzekutoni \`echo "port=80" >> /tmp/iac-demo/app.conf\` tri herë dhe shikojeni skedarin me \`cat\`. A është idempotente?
4. Shkruani një version që lë gjithmonë saktësisht një rresht, për shembull me \`echo "port=80" > /tmp/iac-demo/app.conf\`.
5. Në repozitorin tuaj shkruani tri fjali se si do ta parandalonte IaC këtë situatë: një server u krijua me dorë para dy vjetësh, ka një rregull të gabuar firewall-i dhe askush nuk e di kush e ndryshoi.`,
    },
    expectedOutput: `mkdir: cannot create directory '/tmp/iac-demo': File exists
port=80
port=80
port=80`,
    commonErrors: {
      en: [
        "Fixing production by hand and never updating the code",
        "Writing secrets into infrastructure files",
      ],
      sq: [
        "Rregullimi i prodhimit me dorë pa e përditësuar kurrë kodin",
        "Shkrimi i sekreteve në skedarët e infrastrukturës",
      ],
    },
    validationChecklist: {
      en: [
        "Explain declarative, idempotent and drift",
        "Give three benefits of IaC",
        "Choose between Terraform and Ansible for a task",
      ],
      sq: [
        "Shpjegoni deklarative, idempotente dhe drift",
        "Jepni tri përfitime të IaC",
        "Zgjidhni mes Terraform dhe Ansible për një detyrë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-11-lesson-2",
    moduleId: "mod-11",
    title: { en: "Terraform Basics", sq: "Bazat e Terraform" },
    content: {
      en: `**Terraform** creates infrastructure from files that end in \`.tf\`. The language is called **HCL**. **OpenTofu** is an open-source fork that uses the same language and almost the same commands, with \`tofu\` instead of \`terraform\`.

\`\`\`hcl
# main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    random = { source = "hashicorp/random", version = "~> 3.6" }
    local  = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

variable "environment" {
  type        = string
  description = "Name of the environment"
  default     = "dev"
}

resource "random_pet" "server" {
  length = 2
}

resource "local_file" "config" {
  filename = "\${path.module}/\${var.environment}.conf"
  content  = "server_name=\${random_pet.server.id}\\n"
}

output "server_name" {
  value = random_pet.server.id
}
\`\`\`

The blocks:

- \`terraform\`: which versions are accepted. \`~> 3.6\` means 3.6 or newer, but below 4.0.
- \`variable\`: an input, used as \`var.environment\`.
- \`resource\`: something to create. It has a **type** (\`random_pet\`) and a **name** you choose (\`server\`).
- \`output\`: a value shown at the end or passed to others.

Because \`local_file\` uses \`random_pet.server.id\`, Terraform knows the name must be created first. You do not write the order yourself.

The daily workflow has four commands:

1. \`terraform init\` downloads the providers. Run it once per project, and after changing providers.
2. \`terraform plan\` shows what would change. Nothing is touched.
3. \`terraform apply\` makes the change after you confirm.
4. \`terraform destroy\` removes everything.

**Read the plan.** The signs are \`+\` create, \`~\` change, \`-\` delete and \`-/+\` **replace**, which means delete and create again. Replacing a database means losing its data, so look for that sign before you type \`yes\`.

Commit the file \`.terraform.lock.hcl\`, which records the provider versions. Do not commit the \`.terraform\` folder.`,
      sq: `**Terraform** krijon infrastrukturë nga skedarë që mbarojnë me \`.tf\`. Gjuha quhet **HCL**. **OpenTofu** është një degëzim me burim të hapur që përdor të njëjtën gjuhë dhe pothuajse të njëjtat komanda, me \`tofu\` në vend të \`terraform\`.

\`\`\`hcl
# main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    random = { source = "hashicorp/random", version = "~> 3.6" }
    local  = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

variable "environment" {
  type        = string
  description = "Name of the environment"
  default     = "dev"
}

resource "random_pet" "server" {
  length = 2
}

resource "local_file" "config" {
  filename = "\${path.module}/\${var.environment}.conf"
  content  = "server_name=\${random_pet.server.id}\\n"
}

output "server_name" {
  value = random_pet.server.id
}
\`\`\`

Blloqet:

- \`terraform\`: cilat versione pranohen. \`~> 3.6\` do të thotë 3.6 ose më i ri, por nën 4.0.
- \`variable\`: një hyrje, e përdorur si \`var.environment\`.
- \`resource\`: diçka për t'u krijuar. Ka një **tip** (\`random_pet\`) dhe një **emër** që e zgjidhni ju (\`server\`).
- \`output\`: një vlerë që shfaqet në fund ose u kalohet të tjerëve.

Meqë \`local_file\` përdor \`random_pet.server.id\`, Terraform e di që emri duhet të krijohet i pari. Radhën nuk e shkruani vetë.

Rrjedha e përditshme ka katër komanda:

1. \`terraform init\` i shkarkon ofruesit. Ekzekutojeni një herë për projekt dhe pas ndryshimit të ofruesve.
2. \`terraform plan\` tregon çfarë do të ndryshonte. Nuk preket asgjë.
3. \`terraform apply\` e bën ndryshimin pasi ta konfirmoni.
4. \`terraform destroy\` heq gjithçka.

**Lexojeni planin.** Shenjat janë \`+\` krijo, \`~\` ndrysho, \`-\` fshi dhe \`-/+\` **zëvendëso**, që do të thotë fshi dhe krijo përsëri. Zëvendësimi i një baze të dhënash do të thotë humbje e të dhënave, prandaj kërkojeni atë shenjë para se të shkruani \`yes\`.

Ruajeni në Git skedarin \`.terraform.lock.hcl\`, që regjistron versionet e ofruesve. Mos e ruani dosjen \`.terraform\`.`,
    },
    labGoal: {
      en: "Go through the full Terraform workflow without a cloud account and without cost.",
      sq: "Kaloni nëpër gjithë rrjedhën e Terraform pa llogari cloud dhe pa kosto.",
    },
    instructions: {
      en: `1. Install Terraform from developer.hashicorp.com. Create a folder \`tf-lab\` and save the file from the lesson as \`main.tf\`.
2. Run these commands. Answer \`yes\` when \`apply\` asks:

\`\`\`bash
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
cat dev.conf
terraform plan
\`\`\`

3. The last plan says "No changes". That is idempotence.
4. Run \`terraform plan -var environment=prod\`. Find the resource that would be **replaced** and the reason (\`forces replacement\`).
5. Edit \`dev.conf\` by hand and run \`terraform plan\` again. Terraform notices the drift.
6. Finish with \`terraform destroy\`.`,
      sq: `1. Instaloni Terraform nga developer.hashicorp.com. Krijoni dosjen \`tf-lab\` dhe ruajeni skedarin nga mësimi si \`main.tf\`.
2. Ekzekutoni këto komanda. Përgjigjuni \`yes\` kur pyet \`apply\`:

\`\`\`bash
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
cat dev.conf
terraform plan
\`\`\`

3. Plani i fundit thotë "No changes". Kjo është idempotenca.
4. Ekzekutoni \`terraform plan -var environment=prod\`. Gjeni burimin që do të **zëvendësohej** dhe arsyen (\`forces replacement\`).
5. Ndryshojeni \`dev.conf\` me dorë dhe ekzekutoni sërish \`terraform plan\`. Terraform e vëren devijimin.
6. Përfundoni me \`terraform destroy\`.`,
    },
    expectedOutput: `Plan: 2 to add, 0 to change, 0 to destroy.
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
server_name = "lucky-otter"
No changes. Your infrastructure matches the configuration.`,
    commonErrors: {
      en: [
        "Typing `yes` without reading the plan",
        "Overlooking `-/+`, which deletes and creates again",
        "Committing the `.terraform` folder",
      ],
      sq: [
        "Shkrimi i `yes` pa e lexuar planin",
        "Mosvërejtja e `-/+`, që fshin dhe krijon përsëri",
        "Ruajtja e dosjes `.terraform` në Git",
      ],
    },
    validationChecklist: {
      en: [
        "Explain init, plan, apply and destroy",
        "Use a variable and an output",
        "Recognise a replacement in a plan",
      ],
      sq: [
        "Shpjegoni init, plan, apply dhe destroy",
        "Përdorni një variabël dhe një output",
        "Dalloni një zëvendësim në plan",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-11-lesson-3",
    moduleId: "mod-11",
    title: { en: "Providers & Resources", sq: "Ofruesit & Burimet" },
    content: {
      en: `A **provider** is a plugin that teaches Terraform to talk to one system: AWS, Azure, Kubernetes, GitHub, Docker. There are thousands in the Terraform Registry. The documentation page of each resource lists its arguments and is worth keeping open while you work.

Resources give you more than what you typed. After creation they have **attributes**, such as an ID or an IP address, that other resources can use.

To **read** something that already exists without managing it, use a \`data\` block, for example to find the newest Linux image.

To avoid copying code:

- \`for_each\` creates one resource for each entry of a map or set. Prefer it to \`count\`: with \`count\`, removing the first item changes the numbers of the others, and Terraform may replace them.
- A **module** is a folder with inputs and outputs, like a function. You write it once and call it many times.

This example runs two websites in Docker from one module:

\`\`\`hcl
# main.tf
terraform {
  required_providers {
    docker = { source = "kreuzwerker/docker", version = "~> 4.0" }
  }
}

provider "docker" {}

variable "sites" {
  type    = map(number)
  default = { shop = 8081, blog = 8082 }
}

resource "docker_image" "nginx" {
  name         = "nginx:1.29-alpine"
  keep_locally = true
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name     = each.key
  port     = each.value
  image_id = docker_image.nginx.image_id
}

output "urls" {
  value = { for name, site in module.site : name => site.url }
}
\`\`\`

\`\`\`hcl
# modules/site/main.tf
terraform {
  required_providers {
    docker = { source = "kreuzwerker/docker" }
  }
}

variable "name" { type = string }
variable "image_id" { type = string }

variable "port" {
  type = number
  validation {
    condition     = var.port > 1023
    error_message = "Use a port above 1023."
  }
}

resource "docker_container" "this" {
  name  = var.name
  image = var.image_id
  ports {
    internal = 80
    external = var.port
  }
}

output "url" { value = "http://localhost:\${var.port}" }
\`\`\`

The \`validation\` block rejects wrong input before anything is created.

Never write credentials in a provider block. Providers read them from the environment or from your CLI login. In pipelines, use OIDC, as you saw in module 7.

Keep modules small and with one purpose. A module that only wraps one resource and passes on every option gives you more work and no benefit.`,
      sq: `Një **ofrues (provider)** është një shtojcë që e mëson Terraform të flasë me një sistem: AWS, Azure, Kubernetes, GitHub, Docker. Ka mijëra në Terraform Registry. Faqja e dokumentacionit të çdo burimi i rendit argumentet e tij dhe ia vlen ta mbani hapur gjatë punës.

Burimet ju japin më shumë sesa shkruat. Pas krijimit kanë **atribute**, si një ID ose adresë IP, që mund t'i përdorin burime të tjera.

Për të **lexuar** diçka që ekziston tashmë pa e menaxhuar, përdorni një bllok \`data\`, për shembull për të gjetur imazhin më të ri Linux.

Për të mos e kopjuar kodin:

- \`for_each\` krijon një burim për çdo element të një map ose set. Parapëlqejeni ndaj \`count\`: me \`count\`, heqja e elementit të parë i ndryshon numrat e të tjerëve, dhe Terraform mund t'i zëvendësojë.
- Një **modul** është një dosje me hyrje dhe dalje, si një funksion. E shkruani një herë dhe e thirrni shumë herë.

Ky shembull ekzekuton dy faqe web në Docker nga një modul i vetëm:

\`\`\`hcl
# main.tf
terraform {
  required_providers {
    docker = { source = "kreuzwerker/docker", version = "~> 4.0" }
  }
}

provider "docker" {}

variable "sites" {
  type    = map(number)
  default = { shop = 8081, blog = 8082 }
}

resource "docker_image" "nginx" {
  name         = "nginx:1.29-alpine"
  keep_locally = true
}

module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name     = each.key
  port     = each.value
  image_id = docker_image.nginx.image_id
}

output "urls" {
  value = { for name, site in module.site : name => site.url }
}
\`\`\`

\`\`\`hcl
# modules/site/main.tf
terraform {
  required_providers {
    docker = { source = "kreuzwerker/docker" }
  }
}

variable "name" { type = string }
variable "image_id" { type = string }

variable "port" {
  type = number
  validation {
    condition     = var.port > 1023
    error_message = "Use a port above 1023."
  }
}

resource "docker_container" "this" {
  name  = var.name
  image = var.image_id
  ports {
    internal = 80
    external = var.port
  }
}

output "url" { value = "http://localhost:\${var.port}" }
\`\`\`

Blloku \`validation\` e refuzon hyrjen e gabuar para se të krijohet diçka.

Mos shkruani kurrë kredenciale në një bllok provider. Ofruesit i lexojnë nga mjedisi ose nga kyçja juaj në CLI. Në pipeline përdorni OIDC, siç e patë në modulin 7.

Mbajini modulet të vogla dhe me një qëllim. Një modul që vetëm mbështjell një burim dhe i kalon të gjitha opsionet ju jep më shumë punë dhe asnjë përfitim.`,
    },
    labGoal: {
      en: "Write a module and use it to run two websites.",
      sq: "Shkruani një modul dhe përdoreni për të ekzekutuar dy faqe web.",
    },
    instructions: {
      en: `1. Start Docker. In a new folder create \`main.tf\` and \`modules/site/main.tf\` with the content from the lesson.
2. Create the websites and look at the result:

\`\`\`bash
terraform init
terraform apply
curl -s http://localhost:8081 | grep title
docker ps --format '{{.Names}} {{.Ports}}'
terraform state list
\`\`\`

3. Add a third site, \`docs = 8083\`, to the map and run \`terraform plan\`. Only one container is added.
4. Give a site the port 80 and read the validation error.
5. Remove everything with \`terraform destroy\`.`,
      sq: `1. Nisni Docker. Në një dosje të re krijoni \`main.tf\` dhe \`modules/site/main.tf\` me përmbajtjen nga mësimi.
2. Krijoni faqet dhe shikoni rezultatin:

\`\`\`bash
terraform init
terraform apply
curl -s http://localhost:8081 | grep title
docker ps --format '{{.Names}} {{.Ports}}'
terraform state list
\`\`\`

3. Shtoni një faqe të tretë, \`docs = 8083\`, në map dhe ekzekutoni \`terraform plan\`. Shtohet vetëm një kontejner.
4. Jepini një faqeje portin 80 dhe lexoni gabimin e validimit.
5. Hiqni gjithçka me \`terraform destroy\`.`,
    },
    expectedOutput: `Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
urls = {
  "blog" = "http://localhost:8082"
  "shop" = "http://localhost:8081"
}
<title>Welcome to nginx!</title>
docker_image.nginx
module.site["blog"].docker_container.this
module.site["shop"].docker_container.this`,
    commonErrors: {
      en: [
        "Using `count` for a list that will change",
        "Writing access keys in the provider block",
        "Leaving provider versions open, so an update breaks the project",
      ],
      sq: [
        "Përdorimi i `count` për një listë që do të ndryshojë",
        "Shkrimi i çelësave të qasjes në bllokun provider",
        "Lënia e versioneve të ofruesve pa kufi, kështu që një përditësim e prish projektin",
      ],
    },
    validationChecklist: {
      en: [
        "Explain provider, resource, data and module",
        "Create several resources with for_each",
        "Write a module with inputs, validation and an output",
      ],
      sq: [
        "Shpjegoni provider, resource, data dhe module",
        "Krijoni disa burime me for_each",
        "Shkruani një modul me hyrje, validim dhe një output",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-11-lesson-4",
    moduleId: "mod-11",
    title: { en: "State Management", sq: "Menaxhimi i Gjendjes" },
    content: {
      en: `Terraform remembers what it created in a file called the **state**, \`terraform.tfstate\`. It connects the name in your code (\`aws_instance.web\`) with the real object (\`i-0abc123\`). When you run \`plan\`, Terraform compares three things: the code, the state and reality.

Without the state, Terraform would not know what belongs to it and would try to create everything again.

Two rules follow:

1. **Never commit the state to Git.** It can contain passwords in plain text.
2. **Never edit it by hand.**

When you work in a team, keep the state in a shared **remote backend**:

\`\`\`hcl
terraform {
  backend "s3" {
    bucket       = "shqipops-terraform-state"
    key          = "shop/prod.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
\`\`\`

- \`encrypt\` protects the file, and access to the bucket should be limited to a few identities.
- \`use_lockfile\` is a **lock**: while one person applies, others must wait. Two applies at the same time could damage the state. Older examples use a DynamoDB table for this.
- Turn on versioning for the bucket, so you can return to an earlier state.

Use a separate state for each environment. A mistake in test then cannot touch production, and plans stay fast.

If you rename a resource in the code, Terraform sees one that disappeared and a new one, and it wants to destroy and create. Tell it about the new name instead:

\`\`\`hcl
moved {
  from = random_pet.server
  to   = random_pet.web_server
}
\`\`\`

For something that was created by hand, an \`import\` block brings it under Terraform without creating it again.`,
      sq: `Terraform e mban mend çfarë krijoi në një skedar të quajtur **gjendja (state)**, \`terraform.tfstate\`. Ai e lidh emrin në kodin tuaj (\`aws_instance.web\`) me objektin real (\`i-0abc123\`). Kur ekzekutoni \`plan\`, Terraform krahason tri gjëra: kodin, gjendjen dhe realitetin.

Pa gjendjen, Terraform nuk do ta dinte çfarë i takon dhe do të përpiqej ta krijonte gjithçka përsëri.

Nga kjo dalin dy rregulla:

1. **Mos e ruani kurrë gjendjen në Git.** Mund të përmbajë fjalëkalime në tekst të lexueshëm.
2. **Mos e ndryshoni kurrë me dorë.**

Kur punoni në ekip, mbajeni gjendjen në një **backend të largët** të përbashkët:

\`\`\`hcl
terraform {
  backend "s3" {
    bucket       = "shqipops-terraform-state"
    key          = "shop/prod.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
\`\`\`

- \`encrypt\` e mbron skedarin, dhe qasja te bucket-i duhet të kufizohet në pak identitete.
- \`use_lockfile\` është një **kyçje (lock)**: ndërsa një person bën apply, të tjerët duhet të presin. Dy apply njëkohësisht mund ta dëmtojnë gjendjen. Shembujt më të vjetër përdorin një tabelë DynamoDB për këtë.
- Aktivizoni versionimin e bucket-it, që të mund të ktheheni te një gjendje e mëparshme.

Përdorni një gjendje të veçantë për çdo mjedis. Atëherë një gabim në test nuk e prek dot prodhimin, dhe planet mbeten të shpejta.

Nëse e riemërtoni një burim në kod, Terraform sheh një që u zhduk dhe një të ri, dhe do të fshijë e të krijojë. Tregojini emrin e ri:

\`\`\`hcl
moved {
  from = random_pet.server
  to   = random_pet.web_server
}
\`\`\`

Për diçka që u krijua me dorë, një bllok \`import\` e sjell nën Terraform pa e krijuar përsëri.`,
    },
    labGoal: {
      en: "Look inside the state and rename a resource without destroying it.",
      sq: "Shikoni brenda gjendjes dhe riemërtoni një burim pa e shkatërruar.",
    },
    instructions: {
      en: `1. Go back to the \`tf-lab\` project from lesson 2 and work through these commands:

\`\`\`bash
terraform apply
terraform state list
terraform state show random_pet.server

# rename the resource "server" to "web_server" everywhere in main.tf, then:
terraform plan        # wants to destroy and create
# add the moved block from the lesson, then:
terraform plan        # only moves it
terraform apply
\`\`\`

2. Open \`terraform.tfstate\` and find the name of the server in plain text. Think about what this means for passwords.
3. Create a \`.gitignore\` with these lines: \`.terraform/\`, \`*.tfstate\`, \`*.tfstate.*\`, \`*.tfvars\`.
4. Run \`terraform destroy\`, then push the code and the lock file to GitHub. Check on the website that no state file is there, and submit the address. This completes the module.`,
      sq: `1. Kthehuni te projekti \`tf-lab\` nga mësimi 2 dhe kaloni nëpër këto komanda. Në mes, riemërtojeni burimin \`server\` në \`web_server\` kudo te \`main.tf\`, pastaj shtoni bllokun \`moved\` nga mësimi:

\`\`\`bash
terraform apply
terraform state list
terraform state show random_pet.server

# rename the resource "server" to "web_server" everywhere in main.tf, then:
terraform plan        # wants to destroy and create
# add the moved block from the lesson, then:
terraform plan        # only moves it
terraform apply
\`\`\`

2. Hapni \`terraform.tfstate\` dhe gjeni emrin e serverit në tekst të lexueshëm. Mendoni çfarë do të thotë kjo për fjalëkalimet.
3. Krijoni një \`.gitignore\` me këta rreshta: \`.terraform/\`, \`*.tfstate\`, \`*.tfstate.*\`, \`*.tfvars\`.
4. Ekzekutoni \`terraform destroy\`, pastaj dërgojini kodin dhe skedarin lock në GitHub. Kontrolloni në faqe që nuk ka skedar gjendjeje dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `local_file.config
random_pet.server
Plan: 2 to add, 0 to change, 2 to destroy.
  # random_pet.server has moved to random_pet.web_server
Plan: 0 to add, 0 to change, 0 to destroy.`,
    commonErrors: {
      en: [
        "Pushing `terraform.tfstate` to a public repository",
        "Keeping the state on one laptop while a team works on the project",
        "Using one state for test and production",
      ],
      sq: [
        "Dërgimi i `terraform.tfstate` në një repozitor publik",
        "Mbajtja e gjendjes në një laptop ndërsa në projekt punon një ekip",
        "Përdorimi i një gjendjeje për test dhe prodhim",
      ],
    },
    validationChecklist: {
      en: [
        "Explain what the state is for",
        "Describe a safe remote backend",
        "Submit a repository without a state file",
      ],
      sq: [
        "Shpjegoni për çfarë shërben gjendja",
        "Përshkruani një backend të largët të sigurt",
        "Dorëzoni një repozitor pa skedar gjendjeje",
      ],
    },
    version: "1.0.0",
  },
];
