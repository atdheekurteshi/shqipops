import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-2-lesson-1",
    moduleId: "mod-2",
    title: { en: "Introduction to Linux OS", sq: "Hyrje në Sistemin Operativ Linux" },
    content: {
      en: `Linux is a free, open-source operating system. Most cloud servers and practically all containers run on it, which is why it comes first in a DevOps career.

A Linux system has a few layers:

- **Kernel**: talks to the hardware and shares processor time, memory and disks between programs.
- **Shell**: the program that reads your commands. The most common one is **Bash**.
- **Distribution**: the kernel plus tools and a package manager. Examples are Ubuntu, Debian, Red Hat Enterprise Linux and Alpine.

On a server there is usually no desktop. You connect with SSH and type commands. A command has three parts: \`ls -l /etc\` means run **ls**, with the **option** \`-l\`, on the **argument** \`/etc\`.

Three commands tell you where you have landed on an unknown machine:

\`\`\`bash
whoami            # which user am I?
uname -sr         # kernel name and version
cat /etc/os-release   # distribution name and version
\`\`\`

When you do not know a command, ask the system: \`ls --help\` gives a summary and \`man ls\` opens the full manual (press \`q\` to leave).

To practise you need a Linux shell. On Windows, install WSL with \`wsl --install\`. On macOS the Terminal is close enough for this module. You can also use the simulator below, which uses AI to imitate the output.`,
      sq: `Linux është një sistem operativ falas dhe me burim të hapur. Shumica e serverëve në cloud dhe praktikisht të gjithë kontejnerët punojnë me të, prandaj është hapi i parë në karrierën DevOps.

Një sistem Linux ka disa shtresa:

- **Kerneli**: komunikon me harduerin dhe ua ndan programeve kohën e procesorit, memorien dhe disqet.
- **Shell-i**: programi që i lexon komandat tuaja. Më i përdoruri është **Bash**.
- **Shpërndarja (distribution)**: kerneli bashkë me mjete dhe një menaxher paketash. Shembuj janë Ubuntu, Debian, Red Hat Enterprise Linux dhe Alpine.

Në server zakonisht nuk ka desktop. Lidheni me SSH dhe shkruani komanda. Një komandë ka tri pjesë: \`ls -l /etc\` do të thotë ekzekuto **ls**, me **opsionin** \`-l\`, mbi **argumentin** \`/etc\`.

Tri komanda ju tregojnë ku ndodheni në një makinë të panjohur: \`whoami\` tregon përdoruesin, \`uname -sr\` kernelin dhe skedari \`/etc/os-release\` shpërndarjen.

\`\`\`bash
whoami            # which user am I?
uname -sr         # kernel name and version
cat /etc/os-release   # distribution name and version
\`\`\`

Kur nuk e njihni një komandë, pyeteni sistemin: \`ls --help\` jep një përmbledhje dhe \`man ls\` hap manualin e plotë (shtypni \`q\` për të dalë).

Për praktikë ju duhet një shell Linux. Në Windows instaloni WSL me \`wsl --install\`. Në macOS mjafton Terminali për këtë modul. Mund të përdorni edhe simulatorin më poshtë, i cili e imiton rezultatin me AI.`,
    },
    labGoal: {
      en: "Open a Linux shell and find out which user, kernel and distribution you are working with.",
      sq: "Hapni një shell Linux dhe zbuloni me cilin përdorues, kernel dhe shpërndarje po punoni.",
    },
    instructions: {
      en: `1. Run \`whoami\`, then \`uname -sr\`.
2. Run \`cat /etc/os-release\` and find the line that starts with \`PRETTY_NAME\`.
3. Run \`ls /\` to see the top of the file system.
4. Run \`ls --help\` and find out what the option \`-a\` does. Then try \`ls -a ~\`.`,
      sq: `1. Ekzekutoni \`whoami\`, pastaj \`uname -sr\`.
2. Ekzekutoni \`cat /etc/os-release\` dhe gjeni rreshtin që fillon me \`PRETTY_NAME\`.
3. Ekzekutoni \`ls /\` për të parë majën e sistemit të skedarëve.
4. Ekzekutoni \`ls --help\` dhe zbuloni çfarë bën opsioni \`-a\`. Pastaj provoni \`ls -a ~\`.`,
    },
    expectedOutput: `student
Linux 6.8.0-60-generic
PRETTY_NAME="Ubuntu 24.04.2 LTS"
bin  boot  dev  etc  home  lib  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var`,
    commonErrors: {
      en: [
        "Writing commands in capital letters: Linux treats `ls` and `LS` as different names",
        "Forgetting the space between a command and its option, as in `ls-l`",
      ],
      sq: [
        "Shkrimi i komandave me shkronja të mëdha: Linux i trajton `ls` dhe `LS` si emra të ndryshëm",
        "Harrimi i hapësirës mes komandës dhe opsionit, si te `ls-l`",
      ],
    },
    validationChecklist: {
      en: [
        "Explain kernel, shell and distribution",
        "Identify the distribution of a machine",
        "Find help for an unknown command",
      ],
      sq: [
        "Shpjegoni kernelin, shell-in dhe shpërndarjen",
        "Identifikoni shpërndarjen e një makine",
        "Gjeni ndihmë për një komandë të panjohur",
      ],
    },
    version: "1.1.0",
  },
  {
    id: "mod-2-lesson-2",
    moduleId: "mod-2",
    title: { en: "File System & Navigation", sq: "Sistemi i Skedarëve & Navigimi" },
    content: {
      en: `Linux has one tree of files that starts at \`/\`, called the **root**. There are no drive letters. Disks are attached somewhere inside the tree.

| Directory | What lives there |
|---|---|
| \`/home\` | Personal files of each user |
| \`/etc\` | Configuration files |
| \`/var/log\` | Log files |
| \`/tmp\` | Temporary files |
| \`/usr/bin\` | Installed programs |

A path can be **absolute**, starting at the root (\`/home/student/lab\`), or **relative**, starting where you are now (\`lab/logs\`). The shortcuts are \`.\` for here, \`..\` for one level up and \`~\` for your home directory.

\`\`\`bash
pwd                     # print where I am
cd /var/log             # go to an absolute path
cd ..                   # go up one level
cd ~                    # go to my home directory
mkdir -p lab/logs       # create nested directories
cp app.log lab/logs/    # copy
mv app.log old.log      # move or rename
rm old.log              # delete, there is no recycle bin
\`\`\`

To read files use \`cat\` for short ones, \`less\` for long ones and \`tail -f\` to follow a log as it grows. To search, \`grep\` looks *inside* files and \`find\` looks for files by *name*, size or age.

Commands can be joined. The pipe \`|\` sends the output of one command to the next, \`>\` writes output to a file and replaces it, and \`>>\` adds to the end. For example, \`grep ERROR app.log | wc -l\` counts the errors in a log.`,
      sq: `Linux ka një pemë të vetme skedarësh që fillon te \`/\`, e quajtur **rrënja (root)**. Nuk ka shkronja disqesh. Disqet lidhen diku brenda pemës.

| Direktoria | Çfarë përmban |
|---|---|
| \`/home\` | Skedarët personalë të çdo përdoruesi |
| \`/etc\` | Skedarët e konfigurimit |
| \`/var/log\` | Skedarët e regjistrave (logs) |
| \`/tmp\` | Skedarët e përkohshëm |
| \`/usr/bin\` | Programet e instaluara |

Një shteg mund të jetë **absolut**, duke filluar nga rrënja (\`/home/student/lab\`), ose **relativ**, duke filluar nga vendi ku jeni tani (\`lab/logs\`). Shkurtesat janë \`.\` për këtu, \`..\` për një nivel më lart dhe \`~\` për direktorinë tuaj personale.

Komandat më poshtë, me radhë: tregojnë ku jeni, ju lëvizin nëpër pemë, krijojnë direktori, kopjojnë, riemërtojnë dhe fshijnë. Kini kujdes me \`rm\`, sepse nuk ka kosh plehrash.

\`\`\`bash
pwd                     # print where I am
cd /var/log             # go to an absolute path
cd ..                   # go up one level
cd ~                    # go to my home directory
mkdir -p lab/logs       # create nested directories
cp app.log lab/logs/    # copy
mv app.log old.log      # move or rename
rm old.log              # delete, there is no recycle bin
\`\`\`

Për të lexuar skedarë përdorni \`cat\` për të shkurtrit, \`less\` për të gjatët dhe \`tail -f\` për të ndjekur një log ndërsa rritet. Për kërkim, \`grep\` kërkon *brenda* skedarëve, ndërsa \`find\` i kërkon skedarët sipas *emrit*, madhësisë ose moshës.

Komandat mund të lidhen. Shenja \`|\` ia kalon rezultatin e një komande tjetrës, \`>\` e shkruan rezultatin në skedar dhe e zëvendëson atë, ndërsa \`>>\` e shton në fund. Për shembull, \`grep ERROR app.log | wc -l\` numëron gabimet në një log.`,
    },
    labGoal: {
      en: "Create a small directory tree, then find the errors in a log file.",
      sq: "Krijoni një pemë të vogël direktorish, pastaj gjeni gabimet në një skedar log.",
    },
    instructions: {
      en: `1. Run these commands one by one and predict the result before you press Enter:

\`\`\`bash
mkdir -p ~/lab/logs && cd ~/lab
printf 'INFO start\\nERROR disk full\\nINFO retry\\nERROR timeout\\n' > logs/app.log
cat logs/app.log
grep ERROR logs/app.log
grep -c ERROR logs/app.log
find ~/lab -name '*.log'
\`\`\`

2. Count the \`INFO\` lines with a pipe: \`grep INFO logs/app.log | wc -l\`.
3. Copy the log to \`logs/backup.log\`, then list the directory with \`ls -lh logs\`.`,
      sq: `1. Ekzekutoni këto komanda një nga një dhe parashikoni rezultatin para se të shtypni Enter:

\`\`\`bash
mkdir -p ~/lab/logs && cd ~/lab
printf 'INFO start\\nERROR disk full\\nINFO retry\\nERROR timeout\\n' > logs/app.log
cat logs/app.log
grep ERROR logs/app.log
grep -c ERROR logs/app.log
find ~/lab -name '*.log'
\`\`\`

2. Numëroni rreshtat \`INFO\` me një pipe: \`grep INFO logs/app.log | wc -l\`.
3. Kopjojeni log-un në \`logs/backup.log\`, pastaj listoni direktorinë me \`ls -lh logs\`.`,
    },
    expectedOutput: `INFO start
ERROR disk full
INFO retry
ERROR timeout
ERROR disk full
ERROR timeout
2
/home/student/lab/logs/app.log`,
    commonErrors: {
      en: [
        "Using `>` when you meant `>>`, which erases the old content of the file",
        "Running `rm -r` without checking `pwd` first",
        "Mixing up `/logs` (from the root) with `logs` (from here)",
      ],
      sq: [
        "Përdorimi i `>` kur donit `>>`, gjë që e fshin përmbajtjen e vjetër të skedarit",
        "Ekzekutimi i `rm -r` pa e kontrolluar më parë `pwd`",
        "Ngatërrimi i `/logs` (nga rrënja) me `logs` (nga vendi ku jeni)",
      ],
    },
    validationChecklist: {
      en: [
        "Move around with absolute and relative paths",
        "Create, copy, rename and delete files",
        "Search a log with grep and count the results",
      ],
      sq: [
        "Lëvizni me shtigje absolute dhe relative",
        "Krijoni, kopjoni, riemërtoni dhe fshini skedarë",
        "Kërkoni në një log me grep dhe numëroni rezultatet",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-2-lesson-3",
    moduleId: "mod-2",
    title: { en: "Permissions & Users", sq: "Lejet & Përdoruesit" },
    content: {
      en: `Every file in Linux has an **owner**, a **group** and three sets of permissions. \`ls -l\` shows them:

\`\`\`text
-rwxr-x---  1 student devs  120 Mar  3 10:12 deploy.sh
 |  |  |      |       |
 |  |  |      owner   group
 |  |  others: no access
 |  group: read and execute
 owner: read, write and execute
\`\`\`

The letters are \`r\` for read, \`w\` for write and \`x\` for execute. On a directory, \`x\` means permission to enter it. The numbers are a shorter way to write the same thing: r=4, w=2, x=1. So \`chmod 750 deploy.sh\` gives 7 (rwx) to the owner, 5 (r-x) to the group and 0 to everyone else.

Useful values are \`644\` for normal files, \`755\` for programs and directories, and \`600\` for private files such as SSH keys. SSH refuses to use a private key that others can read.

\`chown student:devs file\` changes the owner and group. \`id\` shows who you are and which groups you belong to.

The user **root** can do anything. Do not work as root. Use \`sudo\` in front of a single command when you need more rights. It limits mistakes, and the system records who ran what.

The rule behind all of this is **least privilege**: give each person and program only the access it needs. You will meet the same rule again in AWS, Azure and Kubernetes.`,
      sq: `Çdo skedar në Linux ka një **pronar**, një **grup** dhe tri grupe lejesh. \`ls -l\` i tregon ato:

\`\`\`text
-rwxr-x---  1 student devs  120 Mar  3 10:12 deploy.sh
 |  |  |      |       |
 |  |  |      owner   group
 |  |  others: no access
 |  group: read and execute
 owner: read, write and execute
\`\`\`

Në shembull, pronari \`student\` mund ta lexojë, ta ndryshojë dhe ta ekzekutojë skedarin, grupi \`devs\` mund ta lexojë dhe ta ekzekutojë, ndërsa të tjerët nuk kanë qasje.

Shkronjat janë \`r\` për lexim, \`w\` për shkrim dhe \`x\` për ekzekutim. Te direktoritë, \`x\` do të thotë leje për të hyrë. Numrat janë mënyrë më e shkurtër për të njëjtën gjë: r=4, w=2, x=1. Pra \`chmod 750 deploy.sh\` i jep 7 (rwx) pronarit, 5 (r-x) grupit dhe 0 të gjithë të tjerëve.

Vlerat e dobishme janë \`644\` për skedarët e zakonshëm, \`755\` për programet dhe direktoritë, dhe \`600\` për skedarët privatë si çelësat SSH. SSH refuzon të përdorë një çelës privat që mund ta lexojnë të tjerët.

\`chown student:devs file\` ndryshon pronarin dhe grupin. \`id\` tregon kush jeni dhe në cilat grupe bëni pjesë.

Përdoruesi **root** mund të bëjë gjithçka. Mos punoni si root. Përdorni \`sudo\` para një komande të vetme kur ju duhen më shumë të drejta. Kjo i kufizon gabimet, dhe sistemi regjistron kush ekzekutoi çfarë.

Rregulli pas gjithë kësaj është **privilegji minimal (least privilege)**: jepini çdo personi dhe programi vetëm qasjen që i duhet. Të njëjtin rregull do ta takoni sërish në AWS, Azure dhe Kubernetes.`,
    },
    labGoal: {
      en: "Make a script executable and protect a file that contains a password.",
      sq: "Bëjeni një skript të ekzekutueshëm dhe mbroni një skedar që përmban një fjalëkalim.",
    },
    instructions: {
      en: `1. Run these commands. The first \`./hello.sh\` is meant to fail:

\`\`\`bash
cd ~ && mkdir -p perms && cd perms
echo 'echo "Hello from a script"' > hello.sh
ls -l hello.sh
./hello.sh
chmod u+x hello.sh
./hello.sh
echo 'DB_PASSWORD=example' > app.env
chmod 600 app.env
ls -l
\`\`\`

2. Read the last \`ls -l\` and say aloud who can do what with each file.
3. Run \`id\` and note your groups.`,
      sq: `1. Ekzekutoni këto komanda. \`./hello.sh\` i parë duhet të dështojë:

\`\`\`bash
cd ~ && mkdir -p perms && cd perms
echo 'echo "Hello from a script"' > hello.sh
ls -l hello.sh
./hello.sh
chmod u+x hello.sh
./hello.sh
echo 'DB_PASSWORD=example' > app.env
chmod 600 app.env
ls -l
\`\`\`

2. Lexoni rezultatin e fundit të \`ls -l\` dhe thoni me zë kush mund të bëjë çfarë me secilin skedar.
3. Ekzekutoni \`id\` dhe shënoni grupet tuaja.`,
    },
    expectedOutput: `bash: ./hello.sh: Permission denied
Hello from a script
-rw------- 1 student student 20 Mar  3 10:15 app.env
-rwxr--r-- 1 student student 27 Mar  3 10:14 hello.sh`,
    commonErrors: {
      en: [
        "Using `chmod 777` to make an error go away: it lets every user change the file",
        "Putting `sudo` in front of everything instead of fixing the permission",
      ],
      sq: [
        "Përdorimi i `chmod 777` për të hequr një gabim: i lejon çdo përdoruesi ta ndryshojë skedarin",
        "Vendosja e `sudo` para çdo komande në vend që të rregullohet leja",
      ],
    },
    validationChecklist: {
      en: [
        "Read the output of ls -l",
        "Convert between rwx and numbers such as 640",
        "Explain least privilege with an example",
      ],
      sq: [
        "Lexoni rezultatin e ls -l",
        "Ktheni rwx në numra si 640 dhe anasjelltas",
        "Shpjegoni privilegjin minimal me një shembull",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-2-lesson-4",
    moduleId: "mod-2",
    title: { en: "Bash Scripting Fundamentals", sq: "Bazat e Skriptimit Bash" },
    content: {
      en: `If you type the same commands twice, put them in a script. A Bash script is a text file with commands that run from top to bottom.

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

name="\${1:-world}"

if [[ "$name" == "root" ]]; then
  echo "Do not run this as root" >&2
  exit 1
fi

for i in 1 2 3; do
  echo "Hello $name, attempt $i"
done
\`\`\`

What the pieces do:

- \`#!/usr/bin/env bash\` is the **shebang**. It tells the system which program runs the file.
- \`set -euo pipefail\` stops the script at the first error, treats unset variables as errors, and notices failures inside a pipe. Without it, a script carries on after something broke.
- \`$1\` is the first argument, and \`\${1:-world}\` uses \`world\` when it is missing.
- \`if\`, \`[[ ... ]]\` and \`for\` handle decisions and repetition.
- \`>&2\` writes to the error output instead of the normal one.

Every command returns an **exit code**: 0 means success, anything else means failure. You can see the last one with \`echo $?\`. CI/CD pipelines rely on this number to decide whether a step passed.

Always write variables in double quotes, as in \`"$name"\`. Without quotes, a value with spaces is split into several words, and commands such as \`rm\` can act on the wrong files. The free tool **ShellCheck** finds this kind of mistake for you.`,
      sq: `Nëse i shkruani të njëjtat komanda dy herë, vendosini në një skript. Një skript Bash është një skedar teksti me komanda që ekzekutohen nga lart poshtë.

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

name="\${1:-world}"

if [[ "$name" == "root" ]]; then
  echo "Do not run this as root" >&2
  exit 1
fi

for i in 1 2 3; do
  echo "Hello $name, attempt $i"
done
\`\`\`

Çfarë bëjnë pjesët:

- \`#!/usr/bin/env bash\` quhet **shebang**. I tregon sistemit cili program e ekzekuton skedarin.
- \`set -euo pipefail\` e ndal skriptin te gabimi i parë, i trajton variablat e papërcaktuara si gabime dhe i vëren dështimet brenda një pipe. Pa të, skripti vazhdon edhe pasi diçka është prishur.
- \`$1\` është argumenti i parë, dhe \`\${1:-world}\` përdor \`world\` kur ai mungon.
- \`if\`, \`[[ ... ]]\` dhe \`for\` shërbejnë për vendime dhe përsëritje.
- \`>&2\` shkruan te dalja e gabimeve në vend të asaj normale.

Çdo komandë kthen një **kod daljeje (exit code)**: 0 do të thotë sukses, çdo vlerë tjetër dështim. Të fundit mund ta shihni me \`echo $?\`. Pipeline-t CI/CD mbështeten te ky numër për të vendosur nëse një hap kaloi.

Shkruajini gjithmonë variablat në thonjëza të dyfishta, si \`"$name"\`. Pa thonjëza, një vlerë me hapësira ndahet në disa fjalë, dhe komanda si \`rm\` mund të veprojnë mbi skedarët e gabuar. Mjeti falas **ShellCheck** i gjen këto gabime për ju.`,
    },
    labGoal: {
      en: "Write a backup script that checks its input and fails clearly when something is wrong.",
      sq: "Shkruani një skript për kopje rezervë që e kontrollon hyrjen dhe dështon qartë kur diçka nuk është në rregull.",
    },
    instructions: {
      en: `1. Save this as \`backup.sh\` (for example with \`nano backup.sh\`):

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

source_dir="\${1:?Usage: backup.sh <directory>}"
target_dir="$HOME/backups"
stamp="$(date +%Y%m%d-%H%M%S)"

if [[ ! -d "$source_dir" ]]; then
  echo "Not a directory: $source_dir" >&2
  exit 1
fi

mkdir -p "$target_dir"
archive="$target_dir/backup-$stamp.tar.gz"
tar -czf "$archive" -C "$source_dir" .
echo "Created $archive"
\`\`\`

2. Make it executable with \`chmod +x backup.sh\` and run \`./backup.sh ~/lab\`.
3. Run it with a wrong directory, \`./backup.sh /nope\`, then check the exit code with \`echo $?\`.
4. Look inside the archive with \`tar -tzf ~/backups/backup-*.tar.gz\`. If you have several archives, name one of them.
5. Add \`backup.sh\` to your GitHub repository and submit the address. This completes the module.`,
      sq: `1. Ruajeni këtë si \`backup.sh\` (për shembull me \`nano backup.sh\`):

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

source_dir="\${1:?Usage: backup.sh <directory>}"
target_dir="$HOME/backups"
stamp="$(date +%Y%m%d-%H%M%S)"

if [[ ! -d "$source_dir" ]]; then
  echo "Not a directory: $source_dir" >&2
  exit 1
fi

mkdir -p "$target_dir"
archive="$target_dir/backup-$stamp.tar.gz"
tar -czf "$archive" -C "$source_dir" .
echo "Created $archive"
\`\`\`

2. Bëjeni të ekzekutueshëm me \`chmod +x backup.sh\` dhe ekzekutoni \`./backup.sh ~/lab\`.
3. Ekzekutojeni me një direktori të gabuar, \`./backup.sh /nope\`, pastaj shihni kodin e daljes me \`echo $?\`.
4. Shikoni brenda arkivit me \`tar -tzf ~/backups/backup-*.tar.gz\`. Nëse keni disa arkiva, shkruani emrin e njërit.
5. Shtojeni \`backup.sh\` në repozitorin tuaj në GitHub dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `Created /home/student/backups/backup-20260303-101500.tar.gz
Not a directory: /nope
1`,
    commonErrors: {
      en: [
        "Spaces around `=` in an assignment: `name = \"Ana\"` is an error, `name=\"Ana\"` is correct",
        "Leaving variables unquoted",
        "Backing up a directory into itself",
      ],
      sq: [
        "Hapësira rreth `=` në caktim: `name = \"Ana\"` është gabim, `name=\"Ana\"` është e saktë",
        "Lënia e variablave pa thonjëza",
        "Ruajtja e kopjes së një direktorie brenda vetes",
      ],
    },
    validationChecklist: {
      en: [
        "Explain every line of the backup script",
        "Show that it returns a non-zero exit code on failure",
        "Submit the script in your repository",
      ],
      sq: [
        "Shpjegoni çdo rresht të skriptit",
        "Tregoni se kthen kod daljeje të ndryshëm nga zero kur dështon",
        "Dorëzoni skriptin në repozitorin tuaj",
      ],
    },
    version: "1.0.0",
  },
];
