import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-13-lesson-1",
    moduleId: "mod-13",
    title: { en: "Ansible Basics", sq: "Bazat e Ansible" },
    content: {
      en: `Terraform creates servers. **Ansible** sets up what is inside them: packages, users, configuration files and services. It does the same work on one server or on five hundred.

Ansible is **agentless**. You install it only on your own machine, the **control node**. It connects to the others over SSH and needs only Python there. The control node must be Linux, macOS or WSL.

The vocabulary:

- **Inventory**: the list of machines.
- **Module**: a small tool for one job, such as \`file\`, \`copy\`, \`apt\` or \`service\`.
- **Task**: one use of a module.
- **Playbook**: a YAML file with tasks.
- **Facts**: information Ansible collects about each machine, such as the distribution and memory.

The settings of a project are in \`ansible.cfg\`, and the machines are in the inventory. In these labs the only machine is your own:

\`\`\`ini
# ansible.cfg
[defaults]
inventory = inventory.ini
\`\`\`

\`\`\`ini
# inventory.ini
[local]
localhost ansible_connection=local
\`\`\`

Modules describe a **state**, not a command. \`state=directory\` means "this folder must exist". The first run creates it and reports \`CHANGED\`. The second run finds it and reports \`SUCCESS\`, without changing anything. That is **idempotence**.

You can also run any command with the \`shell\` module, but Ansible cannot know whether it changed something. Use it only when no other module fits.`,
      sq: `Terraform i krijon serverët. **Ansible** e rregullon atë që është brenda tyre: paketat, përdoruesit, skedarët e konfigurimit dhe shërbimet. Bën të njëjtën punë në një server ose në pesëqind.

Ansible është **pa agjent (agentless)**. E instaloni vetëm në makinën tuaj, **nyjën e kontrollit (control node)**. Ai lidhet me të tjerat me SSH dhe aty i duhet vetëm Python. Nyja e kontrollit duhet të jetë Linux, macOS ose WSL.

Fjalori:

- **Inventari (inventory)**: lista e makinave.
- **Moduli**: një mjet i vogël për një punë, si \`file\`, \`copy\`, \`apt\` ose \`service\`.
- **Detyra (task)**: një përdorim i një moduli.
- **Playbook**: një skedar YAML me detyra.
- **Faktet (facts)**: informacioni që Ansible e mbledh për çdo makinë, si shpërndarja dhe memoria.

Cilësimet e projektit janë te \`ansible.cfg\`, dhe makinat te inventari. Në këto laboratorë makina e vetme është e juaja:

\`\`\`ini
# ansible.cfg
[defaults]
inventory = inventory.ini
\`\`\`

\`\`\`ini
# inventory.ini
[local]
localhost ansible_connection=local
\`\`\`

Modulet përshkruajnë një **gjendje**, jo një komandë. \`state=directory\` do të thotë "kjo dosje duhet të ekzistojë". Ekzekutimi i parë e krijon dhe raporton \`CHANGED\`. I dyti e gjen dhe raporton \`SUCCESS\`, pa ndryshuar asgjë. Kjo është **idempotenca**.

Mund të ekzekutoni edhe çdo komandë me modulin \`shell\`, por Ansible nuk mund ta dijë nëse ajo ndryshoi diçka. Përdoreni vetëm kur nuk përshtatet asnjë modul tjetër.`,
    },
    labGoal: {
      en: "Install Ansible and see idempotence with your own eyes.",
      sq: "Instaloni Ansible dhe shiheni idempotencën me sytë tuaj.",
    },
    instructions: {
      en: `1. Run these commands on Linux, macOS or WSL:

\`\`\`bash
python3 -m venv ~/ansible-venv && source ~/ansible-venv/bin/activate
pip install ansible
mkdir ~/ansible-lab && cd ~/ansible-lab
printf '[defaults]\\ninventory = inventory.ini\\n' > ansible.cfg
printf '[local]\\nlocalhost ansible_connection=local\\n' > inventory.ini

ansible all -m ping
ansible all -m setup -a 'filter=ansible_distribution*'
ansible all -m file -a 'path=/tmp/ansible-demo state=directory mode=0755'
ansible all -m file -a 'path=/tmp/ansible-demo state=directory mode=0755'
\`\`\`

2. Compare the last two results: the first is \`CHANGED\`, the second \`SUCCESS\`.
3. Run \`ansible-doc file\` and find what \`state=touch\` and \`state=absent\` do.
4. Delete the folder using Ansible, not \`rm\`.`,
      sq: `1. Ekzekutoni këto komanda në Linux, macOS ose WSL:

\`\`\`bash
python3 -m venv ~/ansible-venv && source ~/ansible-venv/bin/activate
pip install ansible
mkdir ~/ansible-lab && cd ~/ansible-lab
printf '[defaults]\\ninventory = inventory.ini\\n' > ansible.cfg
printf '[local]\\nlocalhost ansible_connection=local\\n' > inventory.ini

ansible all -m ping
ansible all -m setup -a 'filter=ansible_distribution*'
ansible all -m file -a 'path=/tmp/ansible-demo state=directory mode=0755'
ansible all -m file -a 'path=/tmp/ansible-demo state=directory mode=0755'
\`\`\`

2. Krahasoni dy rezultatet e fundit: i pari është \`CHANGED\`, i dyti \`SUCCESS\`.
3. Ekzekutoni \`ansible-doc file\` dhe gjeni çfarë bëjnë \`state=touch\` dhe \`state=absent\`.
4. Fshijeni dosjen me Ansible, jo me \`rm\`.`,
    },
    expectedOutput: `localhost | SUCCESS => { "changed": false, "ping": "pong" }
"ansible_distribution": "Ubuntu"
localhost | CHANGED => { "changed": true, "path": "/tmp/ansible-demo" }
localhost | SUCCESS => { "changed": false, "path": "/tmp/ansible-demo" }`,
    commonErrors: {
      en: [
        "Using `shell` for work that a module does better",
        "Trying to run Ansible from Windows without WSL",
      ],
      sq: [
        "Përdorimi i `shell` për punë që një modul e bën më mirë",
        "Përpjekja për ta ekzekutuar Ansible nga Windows pa WSL",
      ],
    },
    validationChecklist: {
      en: [
        "Explain control node, inventory and module",
        "Show the difference between changed and ok",
        "Find the documentation of a module",
      ],
      sq: [
        "Shpjegoni nyjën e kontrollit, inventarin dhe modulin",
        "Tregoni dallimin mes changed dhe ok",
        "Gjeni dokumentacionin e një moduli",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-13-lesson-2",
    moduleId: "mod-13",
    title: { en: "Playbooks & Roles", sq: "Playbooks & Rolet" },
    content: {
      en: `A **playbook** connects machines to work: these hosts should have these roles or tasks. A **role** is a folder with a fixed structure that you can reuse in many playbooks:

\`\`\`yaml
# site.yml
- name: Configure the demo site
  hosts: all
  roles:
    - site
\`\`\`

The tasks of the role:

\`\`\`yaml
# roles/site/tasks/main.yml
- name: Create the site folder
  ansible.builtin.file:
    path: "{{ site_dir }}"
    state: directory
    mode: "0755"

- name: Write the page
  ansible.builtin.template:
    src: index.html.j2
    dest: "{{ site_dir }}/index.html"
    mode: "0644"
  notify: Record the change
\`\`\`

A **handler** is a task that runs only when another task reports a change. Its classic use is restarting a service when its configuration changed, and not otherwise. Here it writes a line to a log:

\`\`\`yaml
# roles/site/handlers/main.yml
- name: Record the change
  ansible.builtin.lineinfile:
    path: "{{ site_dir }}/changes.log"
    line: "Updated to: {{ site_message }}"
    create: true
    mode: "0644"
\`\`\`

The other parts of a role:

- \`defaults/main.yml\`: values for variables that others may replace.
- \`templates/\`: files with placeholders in the **Jinja2** language, such as \`{{ site_message }}\`.
- \`files/\`: files that are copied without changes.

On real servers, tasks such as installing packages need root rights. Add \`become: true\` to those tasks or to the play.

Before touching anything, use two options: \`--check\` shows what would change and \`--diff\` shows the lines. Together they are the Ansible version of \`terraform plan\`.

The recap at the end tells you the result for each host. After a second run it should say \`changed=0\`. If it does not, one of your tasks is not idempotent and should be improved.

Always write modules with their full name, such as \`ansible.builtin.file\`, so it is clear where they come from.`,
      sq: `Një **playbook** i lidh makinat me punën: këto makina duhet t'i kenë këto role ose detyra. Një **rol (role)** është një dosje me strukturë të caktuar që mund ta ripërdorni në shumë playbooks:

\`\`\`yaml
# site.yml
- name: Configure the demo site
  hosts: all
  roles:
    - site
\`\`\`

Detyrat e rolit:

\`\`\`yaml
# roles/site/tasks/main.yml
- name: Create the site folder
  ansible.builtin.file:
    path: "{{ site_dir }}"
    state: directory
    mode: "0755"

- name: Write the page
  ansible.builtin.template:
    src: index.html.j2
    dest: "{{ site_dir }}/index.html"
    mode: "0644"
  notify: Record the change
\`\`\`

Një **handler** është një detyrë që ekzekutohet vetëm kur një detyrë tjetër raporton ndryshim. Përdorimi klasik është rinisja e një shërbimi kur i ndryshoi konfigurimi, dhe jo përndryshe. Këtu ai shkruan një rresht në një log:

\`\`\`yaml
# roles/site/handlers/main.yml
- name: Record the change
  ansible.builtin.lineinfile:
    path: "{{ site_dir }}/changes.log"
    line: "Updated to: {{ site_message }}"
    create: true
    mode: "0644"
\`\`\`

Pjesët e tjera të një roli:

- \`defaults/main.yml\`: vlera për variablat që mund t'i zëvendësojnë të tjerët.
- \`templates/\`: skedarë me vende për t'u plotësuar në gjuhën **Jinja2**, si \`{{ site_message }}\`.
- \`files/\`: skedarë që kopjohen pa ndryshime.

Në serverë të vërtetë, detyra si instalimi i paketave kërkojnë të drejta root. Shtojani \`become: true\` atyre detyrave ose gjithë play-t.

Para se të prekni diçka, përdorni dy opsione: \`--check\` tregon çfarë do të ndryshonte dhe \`--diff\` i tregon rreshtat. Së bashku janë versioni Ansible i \`terraform plan\`.

Përmbledhja në fund ju tregon rezultatin për çdo makinë. Pas ekzekutimit të dytë duhet të thotë \`changed=0\`. Nëse jo, një nga detyrat tuaja nuk është idempotente dhe duhet përmirësuar.

Shkruajini gjithmonë modulet me emrin e plotë, si \`ansible.builtin.file\`, që të jetë e qartë nga vijnë.`,
    },
    labGoal: {
      en: "Write a role with a template and a handler, and show that it is idempotent.",
      sq: "Shkruani një rol me shabllon dhe handler, dhe tregoni se është idempotent.",
    },
    instructions: {
      en: `1. Create the structure of the role:

\`\`\`bash
cd ~/ansible-lab
mkdir -p roles/site/{tasks,handlers,defaults,templates}
cat > roles/site/defaults/main.yml <<'YAML'
site_dir: /tmp/demo-site
site_message: Miresevini
YAML
cat > roles/site/templates/index.html.j2 <<'HTML'
<h1>{{ site_message }}</h1>
<p>Served by {{ inventory_hostname }}</p>
HTML
\`\`\`

2. Save the three files from the lesson at the paths written in their first line.
3. Check, run, run again, then change the message:

\`\`\`bash
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml --check --diff
ansible-playbook site.yml
ansible-playbook site.yml
ansible-playbook site.yml -e 'site_message="Hello again"'
cat /tmp/demo-site/index.html /tmp/demo-site/changes.log
\`\`\`

4. Compare the recaps. Only the runs that changed the page triggered the handler.`,
      sq: `1. Krijoni strukturën e rolit:

\`\`\`bash
cd ~/ansible-lab
mkdir -p roles/site/{tasks,handlers,defaults,templates}
cat > roles/site/defaults/main.yml <<'YAML'
site_dir: /tmp/demo-site
site_message: Miresevini
YAML
cat > roles/site/templates/index.html.j2 <<'HTML'
<h1>{{ site_message }}</h1>
<p>Served by {{ inventory_hostname }}</p>
HTML
\`\`\`

2. Ruajini tre skedarët nga mësimi në shtigjet e shkruara në rreshtin e tyre të parë.
3. Kontrolloni, ekzekutoni, ekzekutoni përsëri, pastaj ndryshojeni mesazhin:

\`\`\`bash
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml --check --diff
ansible-playbook site.yml
ansible-playbook site.yml
ansible-playbook site.yml -e 'site_message="Hello again"'
cat /tmp/demo-site/index.html /tmp/demo-site/changes.log
\`\`\`

4. Krahasoni përmbledhjet. Vetëm ekzekutimet që e ndryshuan faqen e aktivizuan handler-in.`,
    },
    expectedOutput: `RUNNING HANDLER [site : Record the change]
localhost : ok=4  changed=3  unreachable=0  failed=0
localhost : ok=3  changed=0  unreachable=0  failed=0
<h1>Hello again</h1>
<p>Served by localhost</p>
Updated to: Miresevini
Updated to: Hello again`,
    commonErrors: {
      en: [
        "Restarting a service in every run instead of using a handler",
        "Forgetting quotes around a value that starts with `{{`",
        "Leaving a task that reports a change every time",
      ],
      sq: [
        "Rinisja e një shërbimi në çdo ekzekutim në vend që të përdoret handler",
        "Harrimi i thonjëzave rreth një vlere që fillon me `{{`",
        "Lënia e një detyre që raporton ndryshim çdo herë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain playbook, role, template and handler",
        "Preview a change with --check --diff",
        "Reach changed=0 on the second run",
      ],
      sq: [
        "Shpjegoni playbook, role, template dhe handler",
        "Shikojeni paraprakisht një ndryshim me --check --diff",
        "Arrini changed=0 në ekzekutimin e dytë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-13-lesson-3",
    moduleId: "mod-13",
    title: { en: "Inventory Management", sq: "Menaxhimi i Inventarit" },
    content: {
      en: `The **inventory** says which machines exist and which groups they belong to. With a good inventory, the same playbook works for test and production.

\`\`\`yaml
# inventory.yml
all:
  vars:
    ansible_connection: local
  children:
    web:
      hosts:
        web-1:
        web-2:
          site_message: Special page for web-2
    db:
      hosts:
        db-1:
    production:
      children:
        web:
        db:
\`\`\`

A machine can be in several groups, and groups can contain groups. The playbook then chooses with \`hosts: web\` or \`hosts: production\`. At the command line, \`--limit web-1\` restricts a run to one machine, which is a careful way to begin.

**Variables** go in folders next to the inventory or the playbook, not in the tasks:

- \`group_vars/all.yml\` for every machine,
- \`group_vars/web/main.yml\` for one group,
- \`host_vars/web-1.yml\` for one machine.

The more specific value wins: a host beats a group, and a group beats \`all\`. The defaults of a role are the weakest, and \`-e\` on the command line beats everything.

For test and production, create two separate inventories, for example \`inventories/test\` and \`inventories/production\`. Then nobody can change production by forgetting an option.

In the cloud, machines come and go, and a file written by hand is soon wrong. A **dynamic inventory** plugin, such as \`amazon.aws.aws_ec2\`, asks the cloud for the current list and builds groups from tags.

**Secrets** belong in **Ansible Vault**, which encrypts a file with AES-256. The encrypted file may be in Git. The vault password may not.`,
      sq: `**Inventari** tregon cilat makina ekzistojnë dhe në cilat grupe bëjnë pjesë. Me një inventar të mirë, i njëjti playbook funksionon për test dhe prodhim.

\`\`\`yaml
# inventory.yml
all:
  vars:
    ansible_connection: local
  children:
    web:
      hosts:
        web-1:
        web-2:
          site_message: Special page for web-2
    db:
      hosts:
        db-1:
    production:
      children:
        web:
        db:
\`\`\`

Një makinë mund të jetë në disa grupe, dhe grupet mund të përmbajnë grupe. Playbook-u pastaj zgjedh me \`hosts: web\` ose \`hosts: production\`. Në linjën e komandës, \`--limit web-1\` e kufizon ekzekutimin në një makinë, një mënyrë e kujdesshme për të filluar.

**Variablat** shkojnë në dosje pranë inventarit ose playbook-ut, jo te detyrat:

- \`group_vars/all.yml\` për çdo makinë,
- \`group_vars/web/main.yml\` për një grup,
- \`host_vars/web-1.yml\` për një makinë.

Fiton vlera më specifike: makina e mund grupin, dhe grupi e mund \`all\`. Vlerat defaults të një roli janë më të dobëtat, dhe \`-e\` në linjën e komandës i mund të gjitha.

Për test dhe prodhim krijoni dy inventarë të ndarë, për shembull \`inventories/test\` dhe \`inventories/production\`. Atëherë askush nuk mund ta ndryshojë prodhimin duke harruar një opsion.

Në cloud makinat vijnë e shkojnë, dhe një skedar i shkruar me dorë shpejt bëhet i gabuar. Një shtojcë e **inventarit dinamik**, si \`amazon.aws.aws_ec2\`, ia kërkon cloud-it listën aktuale dhe ndërton grupe nga etiketat.

**Sekretet** shkojnë në **Ansible Vault**, i cili e enkripton skedarin me AES-256. Skedari i enkriptuar mund të jetë në Git. Fjalëkalimi i vault-it jo.`,
    },
    labGoal: {
      en: "Manage three machines in two groups with different settings, and encrypt a password.",
      sq: "Menaxhoni tri makina në dy grupe me cilësime të ndryshme dhe enkriptoni një fjalëkalim.",
    },
    instructions: {
      en: `1. Save the inventory from the lesson as \`inventory.yml\`. All three "machines" are your own computer, so you need no servers.
2. Give each group its settings and run the role from the previous lesson:

\`\`\`bash
cd ~/ansible-lab
mkdir -p group_vars/web group_vars/db
echo 'site_dir: "/tmp/demo-{{ inventory_hostname }}"' > group_vars/all.yml
echo 'site_message: Web server' > group_vars/web/main.yml
echo 'site_message: Database server' > group_vars/db/main.yml

ansible-inventory -i inventory.yml --graph
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml --limit db
cat /tmp/demo-{web-1,web-2,db-1}/index.html
\`\`\`

3. Explain why \`web-2\` shows a different message than \`web-1\`.
4. Encrypt a password. Choose a vault password when asked:

\`\`\`bash
printf 'db_password: "example-only"\\n' > group_vars/db/vault.yml
ansible-vault encrypt group_vars/db/vault.yml
head -2 group_vars/db/vault.yml
ansible-vault view group_vars/db/vault.yml
\`\`\`

5. Push the project to GitHub. Check that \`vault.yml\` is encrypted and that the vault password is nowhere, then submit the address. This completes the module.`,
      sq: `1. Ruajeni inventarin nga mësimi si \`inventory.yml\`. Të tri "makinat" janë kompjuteri juaj, prandaj nuk ju duhen serverë.
2. Jepini çdo grupi cilësimet e veta dhe ekzekutoni rolin nga mësimi i kaluar:

\`\`\`bash
cd ~/ansible-lab
mkdir -p group_vars/web group_vars/db
echo 'site_dir: "/tmp/demo-{{ inventory_hostname }}"' > group_vars/all.yml
echo 'site_message: Web server' > group_vars/web/main.yml
echo 'site_message: Database server' > group_vars/db/main.yml

ansible-inventory -i inventory.yml --graph
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml --limit db
cat /tmp/demo-{web-1,web-2,db-1}/index.html
\`\`\`

3. Shpjegoni pse \`web-2\` shfaq mesazh tjetër nga \`web-1\`.
4. Enkriptoni një fjalëkalim. Zgjidhni një fjalëkalim për vault-in kur t'ju kërkohet:

\`\`\`bash
printf 'db_password: "example-only"\\n' > group_vars/db/vault.yml
ansible-vault encrypt group_vars/db/vault.yml
head -2 group_vars/db/vault.yml
ansible-vault view group_vars/db/vault.yml
\`\`\`

5. Dërgojeni projektin në GitHub. Kontrolloni që \`vault.yml\` është i enkriptuar dhe që fjalëkalimi i vault-it nuk është askund, pastaj dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `@all:
  |--@web:
  |  |--web-1
  |  |--web-2
  |--@db:
  |  |--db-1
  |--@production:
  |  |--@web:
  |  |--@db:
  ...
<h1>Web server</h1>
<h1>Special page for web-2</h1>
<h1>Database server</h1>
$ANSIBLE_VAULT;1.1;AES256`,
    commonErrors: {
      en: [
        "Keeping test and production in one inventory without protection",
        "Committing the vault password or an unencrypted secret",
        "Setting the same variable in many places and losing track of which one wins",
      ],
      sq: [
        "Mbajtja e testit dhe prodhimit në një inventar pa mbrojtje",
        "Ruajtja në Git e fjalëkalimit të vault-it ose e një sekreti të paenkriptuar",
        "Vendosja e së njëjtës variabël në shumë vende dhe humbja e fillit se cila fiton",
      ],
    },
    validationChecklist: {
      en: [
        "Build an inventory with nested groups",
        "Predict which variable value wins",
        "Submit a project with an encrypted secret",
      ],
      sq: [
        "Ndërtoni një inventar me grupe brenda grupeve",
        "Parashikoni cila vlerë e variablës fiton",
        "Dorëzoni një projekt me një sekret të enkriptuar",
      ],
    },
    version: "1.0.0",
  },
];
